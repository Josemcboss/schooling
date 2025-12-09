const { Payment, Session, User, Student, Tutor, Notification, Withdrawal } = require('../models');
const stripeService = require('../utils/stripeService');
const emailService = require('../utils/emailService');
const logger = require('../utils/logger');
const { Op } = require('sequelize');

class PaymentController {
  /**
   * POST /api/payments/create-intent - Create payment intent for a session
   */
  async createPaymentIntent(req, res) {
    try {
      const user = req.user;
      const { sessionId, savePaymentMethod = false } = req.body;

      // Verify session exists and user is the student
      const session = await Session.findByPk(sessionId, {
        include: [
          { model: Student, as: 'student' },
          { model: Tutor, as: 'tutor', include: [{ model: User, as: 'user' }] }
        ]
      });

      if (!session) {
        return res.status(404).json({ success: false, message: 'Sesión no encontrada' });
      }

      if (session.student.userId !== user.userId && user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'No autorizado para pagar esta sesión' });
      }

      // Check if payment already exists
      const existingPayment = await Payment.findOne({ 
        where: { sessionId, status: { [Op.in]: ['pending', 'processing'] } },
        order: [['createdAt', 'DESC']]
      });

      // If there's a pending payment, retrieve its payment intent and return it
      if (existingPayment) {
        try {
          const paymentIntent = await stripeService.retrievePaymentIntent(existingPayment.stripePaymentIntentId);
          
          // If the payment intent is still valid, return it
          if (paymentIntent && ['requires_payment_method', 'requires_confirmation', 'requires_action'].includes(paymentIntent.status)) {
            logger.info('Returning existing payment intent', { 
              paymentId: existingPayment.id, 
              sessionId 
            });

            return res.status(200).json({
              success: true,
              message: 'Usando payment intent existente',
              data: {
                paymentId: existingPayment.id,
                clientSecret: paymentIntent.client_secret,
                amount: existingPayment.amount,
                currency: existingPayment.currency
              }
            });
          }
        } catch (err) {
          logger.warn('Could not retrieve existing payment intent, creating new one', { error: err.message });
          // If we can't retrieve the payment intent, delete the old payment and create a new one
          await existingPayment.destroy();
        }
      }

      // Check if payment succeeded
      const succeededPayment = await Payment.findOne({ 
        where: { sessionId, status: 'succeeded' } 
      });

      if (succeededPayment) {
        return res.status(400).json({ 
          success: false, 
          message: 'Esta sesión ya ha sido pagada',
          paymentId: succeededPayment.id 
        });
      }

      // Get or create Stripe customer
      const student = await User.findByPk(user.userId);
      let stripeCustomerId = student.stripeCustomerId;

      if (!stripeCustomerId) {
        const customer = await stripeService.createCustomer({
          email: student.email,
          name: `${student.firstName} ${student.lastName}`,
          metadata: { userId: student.id }
        });
        stripeCustomerId = customer.id;
        await student.update({ stripeCustomerId });
      }

      // Calculate platform fee
      const feeBreakdown = stripeService.calculatePlatformFee(parseFloat(session.price));

      // Log the amount being sent to Stripe
      const amountInDollars = parseFloat(session.price);
      console.log('💰 PAYMENT DEBUG:', {
        sessionId: session.id,
        rawPrice: session.price,
        amountInDollars, 
        amountInCents: Math.round(amountInDollars * 100),
        minimumRequired: 50, // cents for USD
        willPass: Math.round(amountInDollars * 100) >= 50
      });
      
      console.log('💳 FEE BREAKDOWN:', {
        feeBreakdown,
        platformFee: feeBreakdown.platformFee,
        tutorPayout: feeBreakdown.tutorPayout,
        platformFeeFloat: parseFloat(feeBreakdown.platformFee),
        tutorPayoutFloat: parseFloat(feeBreakdown.tutorPayout)
      });

      // Create payment intent
      const paymentIntent = await stripeService.createPaymentIntent({
        amount: parseFloat(session.price),
        currency: session.currency || 'usd',
        metadata: {
          sessionId: session.id,
          studentId: session.studentId,
          tutorId: session.tutorId,
          platformFee: feeBreakdown.platformFee.toString(),
          tutorPayout: feeBreakdown.tutorPayout.toString()
        }
      });

      // Create payment record
      const payment = await Payment.create({
        sessionId: session.id,
        studentId: session.studentId,
        tutorId: session.tutorId,
        amount: parseFloat(session.price),
        currency: (session.currency || 'usd').toUpperCase(),
        paymentMethod: 'card',
        status: 'pending',
        stripePaymentIntentId: paymentIntent.id,
        platformFee: parseFloat(feeBreakdown.platformFee),
        tutorEarnings: parseFloat(feeBreakdown.tutorPayout),
        refundAmount: 0.00
      });

      logger.info('Payment intent created', { 
        paymentId: payment.id, 
        sessionId,
        amount: session.price 
      });

      return res.status(201).json({
        success: true,
        message: 'Payment intent creado exitosamente',
        data: {
          paymentId: payment.id,
          clientSecret: paymentIntent.client_secret,
          amount: session.price,
          currency: session.currency || 'usd',
          feeBreakdown
        }
      });
    } catch (err) {
      logger.error('Error in PaymentController.createPaymentIntent', err);
      return res.status(500).json({ success: false, message: 'Error creando payment intent' });
    }
  }

  /**
   * POST /api/payments/webhook - Stripe webhook handler
   */
  async handleWebhook(req, res) {
    try {
      const signature = req.headers['stripe-signature'];
      const payload = req.body;

      // Verify webhook signature
      let event;
      try {
        event = stripeService.verifyWebhookSignature(payload, signature);
      } catch (err) {
        logger.error('Webhook signature verification failed', err);
        return res.status(400).json({ success: false, message: 'Invalid signature' });
      }

      logger.info('Webhook received', { eventType: event.type, eventId: event.id });

      // Handle different event types
      switch (event.type) {
        case 'payment_intent.succeeded':
          await this.handlePaymentSuccess(event.data.object);
          break;

        case 'payment_intent.payment_failed':
          await this.handlePaymentFailure(event.data.object);
          break;

        case 'payment_intent.canceled':
          await this.handlePaymentCancelled(event.data.object);
          break;

        case 'charge.refunded':
          await this.handleRefund(event.data.object);
          break;

        default:
          logger.info('Unhandled webhook event type', { eventType: event.type });
      }

      return res.json({ success: true, received: true });
    } catch (err) {
      logger.error('Error in PaymentController.handleWebhook', err);
      return res.status(500).json({ success: false, message: 'Webhook error' });
    }
  }

  /**
   * Handle successful payment
   */
  async handlePaymentSuccess(paymentIntent) {
    try {
      const payment = await Payment.findOne({
        where: { stripePaymentIntentId: paymentIntent.id },
        include: [
          { model: Session, as: 'session' },
          { model: Student, as: 'student', include: [{ model: User, as: 'user' }] },
          { model: Tutor, as: 'tutor', include: [{ model: User, as: 'user' }] }
        ]
      });

      if (!payment) {
        logger.warn('Payment not found for payment intent', { paymentIntentId: paymentIntent.id });
        return;
      }

      // Update payment status
      await payment.update({
        status: 'succeeded',
        paidAt: new Date(),
        stripeChargeId: paymentIntent.charges?.data[0]?.id
      });

      // Send confirmation email to student
      try {
        await emailService.sendEmail({
          to: payment.student.user.email,
          subject: 'Pago confirmado - Schooling',
          template: 'payment-confirmation',
          data: {
            studentName: payment.student.user.firstName,
            amount: payment.amount,
            currency: payment.currency.toUpperCase(),
            sessionSubject: payment.session.subject,
            sessionDate: payment.session.scheduledStartTime.toLocaleString()
          }
        });
      } catch (emailError) {
        logger.error('Failed to send payment confirmation email', emailError);
      }

      // Create notifications
      await Notification.create({
        userId: payment.student.userId,
        type: 'payment',
        title: 'Pago confirmado',
        message: `Tu pago de $${payment.amount} ha sido procesado exitosamente`,
        relatedId: payment.id,
        priority: 'medium'
      });

      await Notification.create({
        userId: payment.tutor.userId,
        type: 'payment',
        title: 'Pago recibido',
        message: `Has recibido un pago de $${payment.tutorPayout} (después de comisión)`,
        relatedId: payment.id,
        priority: 'medium'
      });

      logger.info('Payment completed', { paymentId: payment.id });
    } catch (error) {
      logger.error('Error handling payment success', error);
    }
  }

  /**
   * Handle failed payment
   */
  async handlePaymentFailure(paymentIntent) {
    try {
      const payment = await Payment.findOne({
        where: { stripePaymentIntentId: paymentIntent.id },
        include: [
          { model: Student, as: 'student', include: [{ model: User, as: 'user' }] }
        ]
      });

      if (!payment) {
        logger.warn('Payment not found for failed payment intent', { paymentIntentId: paymentIntent.id });
        return;
      }

      await payment.update({
        status: 'failed',
        failureReason: paymentIntent.last_payment_error?.message || 'Payment failed'
      });

      // Notify student
      await Notification.create({
        userId: payment.student.userId,
        type: 'payment',
        title: 'Pago fallido',
        message: 'Tu pago no pudo ser procesado. Por favor intenta nuevamente.',
        relatedId: payment.id,
        priority: 'high'
      });

      logger.info('Payment failed', { paymentId: payment.id });
    } catch (error) {
      logger.error('Error handling payment failure', error);
    }
  }

  /**
   * Handle cancelled payment
   */
  async handlePaymentCancelled(paymentIntent) {
    try {
      const payment = await Payment.findOne({
        where: { stripePaymentIntentId: paymentIntent.id }
      });

      if (payment) {
        await payment.update({ status: 'cancelled' });
        logger.info('Payment cancelled', { paymentId: payment.id });
      }
    } catch (error) {
      logger.error('Error handling payment cancellation', error);
    }
  }

  /**
   * Handle refund
   */
  async handleRefund(charge) {
    try {
      const payment = await Payment.findOne({
        where: { stripeChargeId: charge.id }
      });

      if (payment) {
        await payment.update({
          status: 'refunded',
          refundedAt: new Date(),
          refundAmount: charge.amount_refunded / 100
        });

        logger.info('Payment refunded', { paymentId: payment.id });
      }
    } catch (error) {
      logger.error('Error handling refund', error);
    }
  }

  /**
   * GET /api/payments/:id - Get payment by ID
   */
  async getById(req, res) {
    try {
      const { id } = req.params;
      const user = req.user;

      const payment = await Payment.findByPk(id, {
        include: [
          { model: Session, as: 'session' },
          { model: Student, as: 'student', include: [{ model: User, as: 'user' }] },
          { model: Tutor, as: 'tutor', include: [{ model: User, as: 'user' }] }
        ]
      });

      if (!payment) {
        return res.status(404).json({ success: false, message: 'Pago no encontrado' });
      }

      // Check authorization
      const isAuthorized =
        user.role === 'admin' ||
        payment.student.userId === user.userId ||
        payment.tutor.userId === user.userId;

      if (!isAuthorized) {
        return res.status(403).json({ success: false, message: 'No autorizado' });
      }

      return res.json({ success: true, data: payment });
    } catch (err) {
      logger.error('Error in PaymentController.getById', err);
      return res.status(500).json({ success: false, message: 'Error obteniendo pago' });
    }
  }

  /**
   * GET /api/payments - List payments with filters
   */
  async listPayments(req, res) {
    try {
      const user = req.user;
      const { status, startDate, endDate, page = 1, limit = 20 } = req.query;

      const where = {};

      // Role-based filtering
      if (user.role === 'tutor') {
        const tutor = await Tutor.findOne({ where: { userId: user.userId } });
        if (tutor) {
          where.tutorId = tutor.id;
          logger.info('🔍 Filtering payments for tutor', { tutorId: tutor.id, userId: user.userId });
        }
      } else if (user.role === 'student') {
        const student = await Student.findOne({ where: { userId: user.userId } });
        if (student) {
          where.studentId = student.id;
          logger.info('🔍 Filtering payments for student', { studentId: student.id, userId: user.userId });
        }
      }

      if (status) where.status = status;
      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) where.createdAt[Op.gte] = new Date(startDate);
        if (endDate) where.createdAt[Op.lte] = new Date(endDate);
      }

      const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

      const { count, rows: payments } = await Payment.findAndCountAll({
        where,
        include: [
          { model: Session, as: 'session' },
          { model: Student, as: 'student', include: [{ model: User, as: 'user' }] },
          { model: Tutor, as: 'tutor', include: [{ model: User, as: 'user' }] }
        ],
        offset,
        limit: parseInt(limit, 10),
        order: [['createdAt', 'DESC']]
      });

      logger.info('📊 Payment query results', { 
        role: user.role, 
        count, 
        paymentsReturned: payments.length,
        where: JSON.stringify(where)
      });

      return res.json({
        success: true,
        data: payments,
        pagination: {
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          total: count,
          totalPages: Math.ceil(count / parseInt(limit, 10))
        }
      });
    } catch (err) {
      logger.error('Error in PaymentController.listPayments', err);
      return res.status(500).json({ success: false, message: 'Error listando pagos' });
    }
  }

  /**
   * POST /api/payments/:id/refund - Refund a payment
   */
  async refundPayment(req, res) {
    try {
      const { id } = req.params;
      const { reason, amount } = req.body;
      const user = req.user;

      const payment = await Payment.findByPk(id, {
        include: [
          { model: Session, as: 'session' },
          { model: Student, as: 'student', include: [{ model: User, as: 'user' }] },
          { model: Tutor, as: 'tutor', include: [{ model: User, as: 'user' }] }
        ]
      });

      if (!payment) {
        return res.status(404).json({ success: false, message: 'Pago no encontrado' });
      }

      if (payment.status !== 'succeeded') {
        return res.status(400).json({ success: false, message: 'Solo se pueden reembolsar pagos completados' });
      }

      // Only admin or involved parties can refund
      const isAuthorized =
        user.role === 'admin' ||
        payment.student.userId === user.userId ||
        payment.tutor.userId === user.userId;

      if (!isAuthorized) {
        return res.status(403).json({ success: false, message: 'No autorizado' });
      }

      // Create refund in Stripe
      const refund = await stripeService.createRefund({
        paymentIntentId: payment.stripePaymentIntentId,
        amount: amount ? parseFloat(amount) : null,
        reason: reason || 'requested_by_customer'
      });

      // Update payment record
      await payment.update({
        status: amount && amount < payment.amount ? 'partially_refunded' : 'refunded',
        refundedAt: new Date(),
        refundAmount: (amount ? parseFloat(amount) : payment.amount),
        refundReason: reason
      });

      // Send notification emails
      try {
        await emailService.sendEmail({
          to: payment.student.user.email,
          subject: 'Reembolso procesado - Schooling',
          template: 'refund-confirmation',
          data: {
            studentName: payment.student.user.firstName,
            amount: amount || payment.amount,
            currency: payment.currency.toUpperCase(),
            reason
          }
        });
      } catch (emailError) {
        logger.error('Failed to send refund email', emailError);
      }

      // Create notifications
      await Notification.create({
        userId: payment.student.userId,
        type: 'payment',
        title: 'Reembolso procesado',
        message: `Tu reembolso de $${amount || payment.amount} ha sido procesado`,
        relatedId: payment.id,
        priority: 'medium'
      });

      logger.info('Payment refunded', { paymentId: id, refundId: refund.id });
      return res.json({ 
        success: true, 
        message: 'Reembolso procesado exitosamente',
        data: payment 
      });
    } catch (err) {
      logger.error('Error in PaymentController.refundPayment', err);
      return res.status(500).json({ success: false, message: 'Error procesando reembolso' });
    }
  }

  /**
   * GET /api/payments/methods - List saved payment methods
   */
  async listPaymentMethods(req, res) {
    try {
      const user = req.user;
      const userRecord = await User.findByPk(user.userId);

      if (!userRecord.stripeCustomerId) {
        return res.json({ success: true, data: [] });
      }

      const paymentMethods = await stripeService.listPaymentMethods(userRecord.stripeCustomerId);

      return res.json({ success: true, data: paymentMethods });
    } catch (err) {
      logger.error('Error in PaymentController.listPaymentMethods', err);
      return res.status(500).json({ success: false, message: 'Error listando métodos de pago' });
    }
  }

  /**
   * DELETE /api/payments/methods/:id - Remove payment method
   */
  async removePaymentMethod(req, res) {
    try {
      const { id: paymentMethodId } = req.params;

      await stripeService.detachPaymentMethod(paymentMethodId);

      logger.info('Payment method removed', { paymentMethodId });
      return res.json({ success: true, message: 'Método de pago eliminado' });
    } catch (err) {
      logger.error('Error in PaymentController.removePaymentMethod', err);
      return res.status(500).json({ success: false, message: 'Error eliminando método de pago' });
    }
  }

  /**
   * POST /api/payments/setup-intent - Create setup intent for saving card
   */
  async createSetupIntent(req, res) {
    try {
      const user = req.user;
      const userRecord = await User.findByPk(user.userId);

      let stripeCustomerId = userRecord.stripeCustomerId;

      if (!stripeCustomerId) {
        const customer = await stripeService.createCustomer({
          email: userRecord.email,
          name: `${userRecord.firstName} ${userRecord.lastName}`,
          metadata: { userId: userRecord.id }
        });
        stripeCustomerId = customer.id;
        await userRecord.update({ stripeCustomerId });
      }

      const setupIntent = await stripeService.createSetupIntent(stripeCustomerId);

      return res.json({
        success: true,
        data: {
          clientSecret: setupIntent.client_secret
        }
      });
    } catch (err) {
      logger.error('Error in PaymentController.createSetupIntent', err);
      return res.status(500).json({ success: false, message: 'Error creando setup intent' });
    }
  }

  /**
   * GET /api/payments/stats - Get payment statistics (admin/tutor)
   */
  async getPaymentStats(req, res) {
    try {
      const user = req.user;
      const { startDate, endDate } = req.query;

      const where = { status: 'succeeded' };

      // Role-based filtering
      if (user.role === 'tutor') {
        const tutor = await Tutor.findOne({ where: { userId: user.userId } });
        if (tutor) where.tutorId = tutor.id;
      }

      if (startDate || endDate) {
        where.paidAt = {};
        if (startDate) where.paidAt[Op.gte] = new Date(startDate);
        if (endDate) where.paidAt[Op.lte] = new Date(endDate);
      }

      const payments = await Payment.findAll({ where });

      const stats = {
        totalPayments: payments.length,
        totalRevenue: payments.reduce((sum, p) => sum + parseFloat(p.amount), 0),
        totalPlatformFees: payments.reduce((sum, p) => sum + parseFloat(p.platformFee || 0), 0),
        totalTutorPayouts: payments.reduce((sum, p) => sum + parseFloat(p.tutorPayout || 0), 0),
        averagePayment: payments.length > 0 
          ? payments.reduce((sum, p) => sum + parseFloat(p.amount), 0) / payments.length 
          : 0
      };


      return res.json({ success: true, data: stats });
    } catch (err) {
      logger.error('Error in PaymentController.getPaymentStats', err);
      return res.status(500).json({ success: false, message: 'Error obteniendo estadísticas' });
    }
  }

  /**
   * GET /api/payments/pending-sessions - Get sessions pending payment
   */
  async getPendingPaymentSessions(req, res) {
    try {
      const user = req.user;

      // Get student record for current user
      const student = await Student.findOne({ where: { userId: user.id } });
      if (!student) {
        return res.json({ success: true, data: [] });
      }

      // Get all completed sessions for this student that don't have paid payments
      const sessions = await Session.findAll({
        where: {
          studentId: student.id,
          status: 'completed'
        },
        include: [
          {
            model: Tutor,
            as: 'tutor',
            include: [{ model: User, as: 'user' }]
          },
          {
            model: Student,
            as: 'student',
            include: [{ model: User, as: 'user' }]
          }
        ]
      });

      // Filter sessions that don't have a completed payment
      const pendingPaymentSessions = [];
      for (const session of sessions) {
        const payment = await Payment.findOne({
          where: {
            sessionId: session.id,
            status: 'succeeded'
          }
        });

        if (!payment) {
          pendingPaymentSessions.push({
            id: session.id,
            subject: session.subject,
            title: session.title,
            duration: session.duration,
            price: session.price,
            sessionPrice: session.price,
            currency: session.currency || 'usd',
            scheduledStartTime: session.scheduledStartTime,
            tutorName: `${session.tutor.user.firstName} ${session.tutor.user.lastName}`,
            tutorAvatar: session.tutor.user.avatar,
            status: session.status
          });
        }
      }

      return res.json({ success: true, data: pendingPaymentSessions });
    } catch (err) {
      logger.error('Error in PaymentController.getPendingPaymentSessions', err);
      return res.status(500).json({ success: false, message: 'Error obteniendo sesiones pendientes de pago' });
    }
  }

  /**
   * GET /api/payments/tutor-earnings - Get tutor earnings summary
   */
  async getTutorEarnings(req, res) {
    try {
      const user = req.user;

      // Get tutor record
      const tutor = await Tutor.findOne({ where: { userId: user.userId } });
      if (!tutor) {
        return res.status(404).json({ success: false, message: 'Perfil de tutor no encontrado' });
      }

      // Get all completed payments for this tutor
      const completedPayments = await Payment.findAll({
        where: {
          tutorId: tutor.id,
          status: 'succeeded'
        }
      });

      // Get pending payments
      const pendingPayments = await Payment.findAll({
        where: {
          tutorId: tutor.id,
          status: 'pending'
        }
      });

      // Get completed sessions count
      const sessions = await Session.count({
        where: {
          tutorId: tutor.id,
          status: 'completed'
        }
      });

      // Calculate totals
      const totalEarnings = completedPayments.reduce((sum, p) => {
        const tutorPayout = parseFloat(p.tutorEarnings || p.amount) || 0;
        return sum + tutorPayout;
      }, 0);

      const pending = pendingPayments.reduce((sum, p) => {
        const tutorPayout = parseFloat(p.tutorEarnings || p.amount) || 0;
        return sum + tutorPayout;
      }, 0);

      // Calculate this month earnings
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const thisMonthPayments = completedPayments.filter(p => {
        const paidAt = new Date(p.paidAt || p.createdAt);
        return paidAt >= startOfMonth;
      });

      const thisMonth = thisMonthPayments.reduce((sum, p) => {
        const tutorPayout = parseFloat(p.tutorEarnings || p.amount) || 0;
        return sum + tutorPayout;
      }, 0);

      // Get completed withdrawals to calculate available balance
      const completedWithdrawals = await Withdrawal.findAll({
        where: { 
          tutorId: tutor.id,
          status: 'completed'
        }
      });

      const totalWithdrawn = completedWithdrawals.reduce((sum, w) => {
        return sum + parseFloat(w.amount);
      }, 0);

      const availableBalance = totalEarnings - totalWithdrawn;

      // Return in dollars (not cents) for consistency with new implementation
      const earnings = {
        totalEarnings: totalEarnings.toFixed(2),
        thisMonth: thisMonth.toFixed(2),
        pending: pending.toFixed(2),
        availableBalance: availableBalance.toFixed(2),
        totalWithdrawn: totalWithdrawn.toFixed(2),
        completed: completedPayments.length,
        sessions: sessions
      };

      return res.json({ success: true, data: earnings });
    } catch (err) {
      logger.error('Error in PaymentController.getTutorEarnings', err);
      return res.status(500).json({ success: false, message: 'Error obteniendo ganancias del tutor' });
    }
  }

  /**
   * GET /api/payments/withdrawals - Get withdrawal history for tutor
   */
  async getWithdrawalHistory(req, res) {
    try {
      const user = req.user;
      const { limit = 20, offset = 0 } = req.query;

      // Get tutor
      const tutor = await Tutor.findOne({ where: { userId: user.userId } });
      if (!tutor) {
        return res.status(404).json({ success: false, message: 'Perfil de tutor no encontrado' });
      }

      // Get withdrawals
      const withdrawals = await Withdrawal.findAll({
        where: { tutorId: tutor.id },
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      const total = await Withdrawal.count({ where: { tutorId: tutor.id } });

      return res.json({ 
        success: true, 
        data: withdrawals,
        pagination: {
          total,
          limit: parseInt(limit),
          offset: parseInt(offset)
        }
      });
    } catch (err) {
      logger.error('Error in PaymentController.getWithdrawalHistory', err);
      return res.status(500).json({ 
        success: false, 
        message: 'Error obteniendo historial de retiros' 
      });
    }
  }

  /**
   * POST /api/payments/withdrawals - Create withdrawal request
   */
  async createWithdrawal(req, res) {
    try {
      const user = req.user;
      const { amount, method, accountDetails } = req.body;

      // Get tutor
      const tutor = await Tutor.findOne({ where: { userId: user.userId } });
      if (!tutor) {
        return res.status(404).json({ success: false, message: 'Perfil de tutor no encontrado' });
      }

      // Validate amount
      const amountNum = parseFloat(amount);
      if (isNaN(amountNum) || amountNum < 10) {
        return res.status(400).json({ 
          success: false, 
          message: 'El monto mínimo de retiro es $10.00' 
        });
      }

      // Get tutor earnings - calculate available balance
      const completedPayments = await Payment.findAll({
        where: { 
          tutorId: tutor.id,
          status: 'succeeded'
        }
      });

      const totalEarnings = completedPayments.reduce((sum, payment) => {
        return sum + parseFloat(payment.tutorEarnings || payment.amount);
      }, 0);

      const completedWithdrawals = await Withdrawal.findAll({
        where: { 
          tutorId: tutor.id,
          status: 'completed'
        }
      });

      const totalWithdrawn = completedWithdrawals.reduce((sum, w) => {
        return sum + parseFloat(w.amount);
      }, 0);

      const available = totalEarnings - totalWithdrawn;

      if (amountNum > available) {
        return res.status(400).json({ 
          success: false, 
          message: `Fondos insuficientes. Disponible: $${available.toFixed(2)}` 
        });
      }

      // Check for pending withdrawals
      const pendingWithdrawal = await Withdrawal.findOne({
        where: { 
          tutorId: tutor.id, 
          status: { [Op.in]: ['pending', 'processing'] }
        }
      });

      if (pendingWithdrawal) {
        return res.status(400).json({ 
          success: false, 
          message: 'Ya tienes un retiro pendiente. Espera a que se complete.' 
        });
      }

      // Create withdrawal
      const withdrawal = await Withdrawal.create({
        tutorId: tutor.id,
        amount: amountNum,
        currency: 'USD',
        method: method || 'bank_transfer',
        accountDetails: accountDetails || {},
        status: 'pending'
      });

      logger.info('Withdrawal created', { withdrawalId: withdrawal.id, tutorId: tutor.id, amount: amountNum });

      // Simulate processing with 5 second delay
      setTimeout(async () => {
        try {
          await withdrawal.update({
            status: 'completed',
            processedAt: new Date()
          });

          // Create notification
          await Notification.create({
            userId: user.userId,
            type: 'withdrawal_completed',
            title: '¡Retiro Completado!',
            message: `Tu retiro de $${amountNum.toFixed(2)} ha sido procesado exitosamente.`,
            data: { withdrawalId: withdrawal.id }
          });

          logger.info('Withdrawal processed', { withdrawalId: withdrawal.id });
        } catch (err) {
          logger.error('Error processing withdrawal', err);
        }
      }, 5000); // 5 segundos

      return res.status(201).json({
        success: true,
        message: 'Solicitud de retiro creada. Procesando...',
        data: withdrawal
      });

    } catch (err) {
      logger.error('Error in PaymentController.createWithdrawal', err);
      return res.status(500).json({ 
        success: false, 
        message: 'Error creando solicitud de retiro' 
      });
    }
  }

  /**
   * Helper method to get tutor earnings amount
   */
  async getTutorEarningsAmount(tutorId) {
    const completedPayments = await Payment.findAll({
      where: { 
        tutorId,
        status: 'succeeded'
      }
    });

    const totalEarnings = completedPayments.reduce((sum, payment) => {
      return sum + parseFloat(payment.tutorEarnings || payment.amount);
    }, 0);

    const completedWithdrawals = await Withdrawal.findAll({
      where: { 
        tutorId,
        status: 'completed'
      }
    });

    const totalWithdrawn = completedWithdrawals.reduce((sum, w) => {
      return sum + parseFloat(w.amount);
    }, 0);

    return {
      totalEarnings: totalEarnings.toFixed(2),
      totalWithdrawn: totalWithdrawn.toFixed(2),
      availableBalance: (totalEarnings - totalWithdrawn).toFixed(2)
    };
  }

  /**
   * PUT /api/payments/session/:sessionId - Update payment for a session
   */
  async updateSessionPayment(req, res) {
    try {
      const { sessionId } = req.params;
      const { paymentIntentId, status } = req.body;

      // Find the payment for this session
      const payment = await Payment.findOne({ 
        where: { sessionId },
        order: [['createdAt', 'DESC']]
      });

      if (!payment) {
        return res.status(404).json({ 
          success: false, 
          message: 'Pago no encontrado para esta sesión' 
        });
      }

      // Update payment status
      if (status === 'succeeded' || status === 'completed') {
        await payment.markAsPaid();
        
        // Update session status to confirmed
        const session = await Session.findByPk(sessionId);
        if (session && session.status === 'pending') {
          await session.update({ status: 'confirmed' });
        }
      } else if (status === 'failed') {
        await payment.markAsFailed('Payment failed during confirmation');
      }

      logger.info('Payment updated successfully', { 
        paymentId: payment.id, 
        sessionId,
        status 
      });

      return res.json({ 
        success: true, 
        message: 'Pago actualizado exitosamente',
        data: payment 
      });

    } catch (err) {
      logger.error('Error in PaymentController.updateSessionPayment', err);
      return res.status(500).json({ 
        success: false, 
        message: 'Error actualizando el pago' 
      });
    }
  }

  /**
   * POST /api/payments/:id/simulate-success - Simulate payment success (DEV ONLY)
   */
  async simulatePaymentSuccess(req, res) {
    try {
      // Allow in development and when NODE_ENV is not explicitly set to production
      const isProduction = process.env.NODE_ENV === 'production';
      if (isProduction) {
        return res.status(403).json({ success: false, message: 'Not available in production' });
      }

      const { id } = req.params;
      logger.info('Simulating payment success', { paymentId: id, env: process.env.NODE_ENV || 'not set' });

      const payment = await Payment.findByPk(id, {
        include: [
          { model: Session, as: 'session' },
          { model: Student, as: 'student', include: [{ model: User, as: 'user' }] },
          { model: Tutor, as: 'tutor', include: [{ model: User, as: 'user' }] }
        ]
      });

      if (!payment) {
        return res.status(404).json({ success: false, message: 'Pago no encontrado' });
      }

      if (payment.status === 'succeeded') {
        return res.status(400).json({ success: false, message: 'El pago ya está marcado como exitoso' });
      }

      // Update payment status
      await payment.update({
        status: 'succeeded',
        paidAt: new Date()
      });

      // Create notifications
      await Notification.create({
        userId: payment.student.userId,
        type: 'payment',
        title: 'Pago confirmado',
        message: `Tu pago de $${payment.amount} ha sido procesado exitosamente`,
        relatedEntityType: 'Payment',
        relatedEntityId: payment.id,
        priority: 'normal'
      });

      await Notification.create({
        userId: payment.tutor.userId,
        type: 'payment',
        title: 'Pago recibido',
        message: `Has recibido un pago de $${payment.tutorEarnings} (después de comisión)`,
        relatedEntityType: 'Payment',
        relatedEntityId: payment.id,
        priority: 'normal'
      });

      logger.info('Payment simulated as successful', { paymentId: id });
      return res.json({ success: true, message: 'Pago marcado como exitoso', data: payment });
    } catch (err) {
      logger.error('Error in PaymentController.simulatePaymentSuccess', err);
      return res.status(500).json({ success: false, message: 'Error simulando pago exitoso' });
    }
  }

  /**
   * DELETE /api/payments/:id - Delete payment record
   */
  async deletePayment(req, res) {
    try {
      const { id } = req.params;
      const user = req.user;

      const payment = await Payment.findByPk(id, {
        include: [
          { model: Session, as: 'session', include: [
            { model: Student, as: 'student' },
            { model: Tutor, as: 'tutor' }
          ]}
        ]
      });

      if (!payment) {
        return res.status(404).json({ success: false, message: 'Pago no encontrado' });
      }

      // Verificar que el usuario sea el estudiante que hizo el pago
      const isOwner = 
        payment.session?.student?.userId === user.userId ||
        user.role === 'admin';

      if (!isOwner) {
        return res.status(403).json({ success: false, message: 'No autorizado para eliminar este pago' });
      }

      // Solo permitir eliminar pagos completados o fallidos
      if (!['succeeded', 'completed', 'failed'].includes(payment.status)) {
        return res.status(400).json({ 
          success: false, 
          message: 'Solo se pueden eliminar pagos completados o fallidos' 
        });
      }

      await payment.destroy();

      logger.info('Payment deleted', { paymentId: id, deletedBy: user.userId });
      return res.json({ success: true, message: 'Registro de pago eliminado exitosamente' });
    } catch (err) {
      logger.error('Error in PaymentController.deletePayment', err);
      return res.status(500).json({ success: false, message: 'Error eliminando pago' });
    }
  }
}

module.exports = new PaymentController();


