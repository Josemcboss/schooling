const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const config = require('../config/environment');
const logger = require('./logger');

/**
 * Stripe Payment Service
 * Handles all Stripe API interactions
 */
class StripeService {
  constructor() {
    this.stripe = stripe;
    this.currency = config.stripe?.currency || 'usd';
  }

  /**
   * Create a payment intent for a session
   * @param {Object} params - Payment parameters
   * @returns {Object} Payment intent
   */
  async createPaymentIntent({ amount, currency = this.currency, metadata = {} }) {
    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency,
        metadata,
        automatic_payment_methods: {
          enabled: true,
        },
      });

      logger.info('Payment intent created', { 
        paymentIntentId: paymentIntent.id, 
        amount: amount,
        currency 
      });

      return paymentIntent;
    } catch (error) {
      logger.error('Error creating payment intent', { error: error.message });
      throw error;
    }
  }

  /**
   * Confirm a payment intent with payment method
   * @param {string} paymentIntentId - Payment Intent ID
   * @param {string} paymentMethodId - Payment Method ID
   * @returns {Object} Confirmed payment intent
   */
  async confirmPaymentIntent(paymentIntentId, paymentMethodId) {
    try {
      const paymentIntent = await this.stripe.paymentIntents.confirm(paymentIntentId, {
        payment_method: paymentMethodId,
      });

      logger.info('Payment intent confirmed', { paymentIntentId });
      return paymentIntent;
    } catch (error) {
      logger.error('Error confirming payment intent', { error: error.message, paymentIntentId });
      throw error;
    }
  }

  /**
   * Retrieve a payment intent
   * @param {string} paymentIntentId - Payment Intent ID
   * @returns {Object} Payment intent
   */
  async retrievePaymentIntent(paymentIntentId) {
    try {
      return await this.stripe.paymentIntents.retrieve(paymentIntentId);
    } catch (error) {
      logger.error('Error retrieving payment intent', { error: error.message, paymentIntentId });
      throw error;
    }
  }

  /**
   * Cancel a payment intent
   * @param {string} paymentIntentId - Payment Intent ID
   * @returns {Object} Cancelled payment intent
   */
  async cancelPaymentIntent(paymentIntentId) {
    try {
      const paymentIntent = await this.stripe.paymentIntents.cancel(paymentIntentId);
      logger.info('Payment intent cancelled', { paymentIntentId });
      return paymentIntent;
    } catch (error) {
      logger.error('Error cancelling payment intent', { error: error.message, paymentIntentId });
      throw error;
    }
  }

  /**
   * Create a refund
   * @param {Object} params - Refund parameters
   * @returns {Object} Refund object
   */
  async createRefund({ paymentIntentId, amount = null, reason = 'requested_by_customer' }) {
    try {
      const refundParams = {
        payment_intent: paymentIntentId,
        reason,
      };

      if (amount) {
        refundParams.amount = Math.round(amount * 100); // Partial refund in cents
      }

      const refund = await this.stripe.refunds.create(refundParams);
      
      logger.info('Refund created', { 
        refundId: refund.id, 
        paymentIntentId,
        amount: amount || 'full' 
      });

      return refund;
    } catch (error) {
      logger.error('Error creating refund', { error: error.message, paymentIntentId });
      throw error;
    }
  }

  /**
   * Create a customer
   * @param {Object} params - Customer parameters
   * @returns {Object} Customer object
   */
  async createCustomer({ email, name, metadata = {} }) {
    try {
      const customer = await this.stripe.customers.create({
        email,
        name,
        metadata,
      });

      logger.info('Stripe customer created', { customerId: customer.id, email });
      return customer;
    } catch (error) {
      logger.error('Error creating customer', { error: error.message, email });
      throw error;
    }
  }

  /**
   * Retrieve a customer
   * @param {string} customerId - Customer ID
   * @returns {Object} Customer object
   */
  async retrieveCustomer(customerId) {
    try {
      return await this.stripe.customers.retrieve(customerId);
    } catch (error) {
      logger.error('Error retrieving customer', { error: error.message, customerId });
      throw error;
    }
  }

  /**
   * Attach payment method to customer
   * @param {string} paymentMethodId - Payment Method ID
   * @param {string} customerId - Customer ID
   * @returns {Object} Payment method
   */
  async attachPaymentMethod(paymentMethodId, customerId) {
    try {
      const paymentMethod = await this.stripe.paymentMethods.attach(paymentMethodId, {
        customer: customerId,
      });

      logger.info('Payment method attached', { paymentMethodId, customerId });
      return paymentMethod;
    } catch (error) {
      logger.error('Error attaching payment method', { error: error.message });
      throw error;
    }
  }

  /**
   * List customer payment methods
   * @param {string} customerId - Customer ID
   * @returns {Array} Payment methods
   */
  async listPaymentMethods(customerId) {
    try {
      const paymentMethods = await this.stripe.paymentMethods.list({
        customer: customerId,
        type: 'card',
      });

      return paymentMethods.data;
    } catch (error) {
      logger.error('Error listing payment methods', { error: error.message, customerId });
      throw error;
    }
  }

  /**
   * Detach payment method from customer
   * @param {string} paymentMethodId - Payment Method ID
   * @returns {Object} Payment method
   */
  async detachPaymentMethod(paymentMethodId) {
    try {
      const paymentMethod = await this.stripe.paymentMethods.detach(paymentMethodId);
      logger.info('Payment method detached', { paymentMethodId });
      return paymentMethod;
    } catch (error) {
      logger.error('Error detaching payment method', { error: error.message });
      throw error;
    }
  }

  /**
   * Create a payout to tutor (Connect account or direct transfer)
   * @param {Object} params - Payout parameters
   * @returns {Object} Transfer object
   */
  async createPayout({ amount, currency = this.currency, destination, metadata = {} }) {
    try {
      // For Stripe Connect accounts
      const transfer = await this.stripe.transfers.create({
        amount: Math.round(amount * 100),
        currency,
        destination, // Connect account ID
        metadata,
      });

      logger.info('Payout created', { 
        transferId: transfer.id, 
        amount,
        destination 
      });

      return transfer;
    } catch (error) {
      logger.error('Error creating payout', { error: error.message, destination });
      throw error;
    }
  }

  /**
   * Verify webhook signature
   * @param {string} payload - Request body
   * @param {string} signature - Stripe signature header
   * @returns {Object} Webhook event
   */
  verifyWebhookSignature(payload, signature) {
    try {
      const webhookSecret = config.stripe.webhookSecret;
      
      if (!webhookSecret) {
        logger.warn('Webhook secret not configured');
        return null;
      }

      const event = this.stripe.webhooks.constructEvent(
        payload,
        signature,
        webhookSecret
      );

      logger.info('Webhook signature verified', { eventType: event.type });
      return event;
    } catch (error) {
      logger.error('Webhook signature verification failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Calculate platform fee (commission)
   * @param {number} amount - Transaction amount
   * @param {number} feePercentage - Platform fee percentage (default 15%)
   * @returns {Object} Fee breakdown
   */
  calculatePlatformFee(amount, feePercentage = 15) {
    const platformFee = (amount * feePercentage) / 100;
    const tutorPayout = amount - platformFee;

    return {
      totalAmount: amount,
      platformFee,
      tutorPayout,
      feePercentage,
    };
  }

  /**
   * Create setup intent for saving payment method
   * @param {string} customerId - Customer ID
   * @returns {Object} Setup intent
   */
  async createSetupIntent(customerId) {
    try {
      const setupIntent = await this.stripe.setupIntents.create({
        customer: customerId,
        payment_method_types: ['card'],
      });

      logger.info('Setup intent created', { setupIntentId: setupIntent.id, customerId });
      return setupIntent;
    } catch (error) {
      logger.error('Error creating setup intent', { error: error.message });
      throw error;
    }
  }

  /**
   * Get balance (for admin dashboard)
   * @returns {Object} Balance
   */
  async getBalance() {
    try {
      return await this.stripe.balance.retrieve();
    } catch (error) {
      logger.error('Error retrieving balance', { error: error.message });
      throw error;
    }
  }
}

module.exports = new StripeService();
