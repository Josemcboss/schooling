const paymentController = require('../../../src/controllers/paymentController');
const { Payment, Session, Tutor, User } = require('../../../src/models');
const { logger } = require('../../../src/utils/logger');
const stripe = require('stripe');

jest.mock('../../../src/models');
jest.mock('../../../src/utils/logger');
jest.mock('stripe');

describe('Payment Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createPaymentIntent', () => {
    it('should create a payment intent for a session', async () => {
      const mockSession = {
        id: 'session-1',
        rate: 50,
        Tutor: { id: 'tutor-1', firstName: 'John' }
      };

      const mockPaymentIntent = {
        id: 'pi_test123',
        amount: 5000,
        status: 'requires_payment_method',
        client_secret: 'secret_123'
      };

      Session.findByPk.mockResolvedValue(mockSession);
      stripe.paymentIntents.create.mockResolvedValue(mockPaymentIntent);

      const req = {
        user: { id: 'student-1' },
        body: { sessionId: 'session-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.createPaymentIntent(req, res);

      expect(Session.findByPk).toHaveBeenCalledWith('session-1');
      expect(stripe.paymentIntents.create).toHaveBeenCalledWith({
        amount: 5000,
        currency: 'usd',
        metadata: { sessionId: 'session-1', studentId: 'student-1' }
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockPaymentIntent
      });
    });

    it('should return 404 when session not found', async () => {
      Session.findByPk.mockResolvedValue(null);

      const req = {
        user: { id: 'student-1' },
        body: { sessionId: 'invalid-id' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.createPaymentIntent(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Session not found'
      });
    });

    it('should validate required fields', async () => {
      const req = {
        user: { id: 'student-1' },
        body: {}
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.createPaymentIntent(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: false })
      );
    });

    it('should handle Stripe errors', async () => {
      const mockSession = {
        id: 'session-1',
        rate: 50
      };

      Session.findByPk.mockResolvedValue(mockSession);
      stripe.paymentIntents.create.mockRejectedValue(new Error('Stripe error'));

      const req = {
        user: { id: 'student-1' },
        body: { sessionId: 'session-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.createPaymentIntent(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: false })
      );
    });
  });

  describe('confirmPayment', () => {
    it('should confirm a payment and create payment record', async () => {
      const mockPayment = {
        id: 'payment-1',
        amount: 5000,
        sessionId: 'session-1',
        status: 'completed'
      };

      Payment.create.mockResolvedValue(mockPayment);
      stripe.paymentIntents.retrieve.mockResolvedValue({
        id: 'pi_test123',
        status: 'succeeded',
        amount: 5000,
        metadata: { sessionId: 'session-1' }
      });

      const req = {
        user: { id: 'student-1' },
        body: { paymentIntentId: 'pi_test123' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.confirmPayment(req, res);

      expect(stripe.paymentIntents.retrieve).toHaveBeenCalledWith('pi_test123');
      expect(Payment.create).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
    });

    it('should handle failed payment confirmation', async () => {
      stripe.paymentIntents.retrieve.mockResolvedValue({
        id: 'pi_test123',
        status: 'failed'
      });

      const req = {
        user: { id: 'student-1' },
        body: { paymentIntentId: 'pi_test123' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.confirmPayment(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Payment failed'
      });
    });

    it('should validate required fields', async () => {
      const req = {
        user: { id: 'student-1' },
        body: {}
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.confirmPayment(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe('getPaymentHistory', () => {
    it('should get payment history for a user', async () => {
      const mockPayments = [
        {
          id: 'payment-1',
          amount: 5000,
          status: 'completed',
          createdAt: new Date()
        },
        {
          id: 'payment-2',
          amount: 6000,
          status: 'completed',
          createdAt: new Date()
        }
      ];

      Payment.findAndCountAll.mockResolvedValue({
        rows: mockPayments,
        count: 2
      });

      const req = {
        user: { id: 'student-1' },
        query: { limit: 10, offset: 0 }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.getPaymentHistory(req, res);

      expect(Payment.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ studentId: 'student-1' })
        })
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockPayments,
        total: 2,
        limit: 10,
        offset: 0
      });
    });

    it('should filter payments by status', async () => {
      const mockPayments = [
        { id: 'payment-1', status: 'completed' }
      ];

      Payment.findAndCountAll.mockResolvedValue({
        rows: mockPayments,
        count: 1
      });

      const req = {
        user: { id: 'student-1' },
        query: { status: 'completed', limit: 10, offset: 0 }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.getPaymentHistory(req, res);

      expect(Payment.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            studentId: 'student-1',
            status: 'completed'
          })
        })
      );
    });

    it('should handle errors', async () => {
      Payment.findAndCountAll.mockRejectedValue(new Error('DB Error'));

      const req = {
        user: { id: 'student-1' },
        query: { limit: 10, offset: 0 }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.getPaymentHistory(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getTutorEarnings', () => {
    it('should get tutor earnings', async () => {
      const mockEarnings = {
        total: 15000,
        completed: 15000,
        pending: 0,
        paymentCount: 3
      };

      Tutor.findOne.mockResolvedValue({ id: 'tutor-1', userId: 'user-1' });
      Payment.findAll
        .mockResolvedValueOnce([
          { tutorEarnings: 50, status: 'succeeded', paidAt: new Date() },
          { tutorEarnings: 50, status: 'succeeded', paidAt: new Date() },
          { tutorEarnings: 50, status: 'succeeded', paidAt: new Date() }
        ])
        .mockResolvedValueOnce([]);
      Session.count.mockResolvedValue(3);

      const req = {
        user: { userId: 'user-1' },
        query: {}
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.getTutorEarnings(req, res);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          totalEarnings: expect.any(Number),
          thisMonth: expect.any(Number),
          pending: expect.any(Number),
          available: expect.any(Number),
          completed: expect.any(Number),
          sessions: expect.any(Number)
        })
      });
    });

    it('should filter earnings by date range', async () => {
      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-01-31');

      Payment.findAll.mockResolvedValue([]);

      const req = {
        user: { id: 'tutor-1' },
        query: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString()
        }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.getTutorEarnings(req, res);

      expect(Payment.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.any(Object)
        })
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.any(Object)
      });
    });

    it('should handle errors', async () => {
      Payment.findAll.mockRejectedValue(new Error('DB Error'));

      const req = {
        user: { id: 'tutor-1' },
        query: {}
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.getTutorEarnings(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('refundPayment', () => {
    it('should refund a payment', async () => {
      const mockPayment = {
        id: 'payment-1',
        stripePaymentIntentId: 'pi_test123',
        status: 'completed',
        update: jest.fn().mockResolvedValue({
          id: 'payment-1',
          status: 'refunded'
        })
      };

      Payment.findByPk.mockResolvedValue(mockPayment);
      stripe.refunds.create.mockResolvedValue({
        id: 'ref_test123',
        status: 'succeeded'
      });

      const req = {
        user: { id: 'admin-1', role: 'admin' },
        params: { id: 'payment-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.refundPayment(req, res);

      expect(Payment.findByPk).toHaveBeenCalledWith('payment-1');
      expect(stripe.refunds.create).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Payment refunded successfully'
      });
    });

    it('should return 404 when payment not found', async () => {
      Payment.findByPk.mockResolvedValue(null);

      const req = {
        user: { id: 'admin-1' },
        params: { id: 'invalid-id' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.refundPayment(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should prevent refunding already refunded payments', async () => {
      const mockPayment = {
        id: 'payment-1',
        status: 'refunded'
      };

      Payment.findByPk.mockResolvedValue(mockPayment);

      const req = {
        user: { id: 'admin-1' },
        params: { id: 'payment-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.refundPayment(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Payment is already refunded'
      });
    });

    it('should handle Stripe refund errors', async () => {
      const mockPayment = {
        id: 'payment-1',
        stripePaymentIntentId: 'pi_test123',
        status: 'completed'
      };

      Payment.findByPk.mockResolvedValue(mockPayment);
      stripe.refunds.create.mockRejectedValue(new Error('Stripe error'));

      const req = {
        user: { id: 'admin-1' },
        params: { id: 'payment-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.refundPayment(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe('getPaymentDetails', () => {
    it('should get payment details', async () => {
      const mockPayment = {
        id: 'payment-1',
        amount: 5000,
        status: 'completed',
        Session: { id: 'session-1', title: 'Math Class' },
        Tutor: { id: 'tutor-1', firstName: 'John' }
      };

      Payment.findByPk.mockResolvedValue(mockPayment);

      const req = {
        user: { id: 'student-1' },
        params: { id: 'payment-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.getPaymentDetails(req, res);

      expect(Payment.findByPk).toHaveBeenCalledWith(
        'payment-1',
        expect.any(Object)
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockPayment
      });
    });

    it('should return 404 when payment not found', async () => {
      Payment.findByPk.mockResolvedValue(null);

      const req = {
        user: { id: 'student-1' },
        params: { id: 'invalid-id' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.getPaymentDetails(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should handle errors', async () => {
      Payment.findByPk.mockRejectedValue(new Error('DB Error'));

      const req = {
        user: { id: 'student-1' },
        params: { id: 'payment-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.getPaymentDetails(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('downloadInvoice', () => {
    it('should generate and send invoice', async () => {
      const mockPayment = {
        id: 'payment-1',
        amount: 5000,
        status: 'completed',
        Session: { id: 'session-1' },
        Student: { id: 'student-1', email: 'student@example.com' }
      };

      Payment.findByPk.mockResolvedValue(mockPayment);

      const req = {
        user: { id: 'student-1' },
        params: { id: 'payment-1' }
      };
      const res = {
        setHeader: jest.fn(),
        send: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.downloadInvoice(req, res);

      expect(Payment.findByPk).toHaveBeenCalledWith('payment-1');
      expect(res.setHeader).toHaveBeenCalled();
    });

    it('should return 404 when payment not found', async () => {
      Payment.findByPk.mockResolvedValue(null);

      const req = {
        user: { id: 'student-1' },
        params: { id: 'invalid-id' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await paymentController.downloadInvoice(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });
});
