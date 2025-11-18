const Stripe = require('stripe');

// Inicializar Stripe con la clave secreta
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// Configuración de Stripe
const stripeConfig = {
  apiVersion: '2023-10-16',
  maxNetworkRetries: 3,
  timeout: 80000
};

// Funciones auxiliares para pagos
const stripeHelpers = {
  // Crear un cliente de Stripe
  createCustomer: async (email, name, metadata = {}) => {
    try {
      return await stripe.customers.create({
        email,
        name,
        metadata
      });
    } catch (error) {
      throw new Error(`Error creating Stripe customer: ${error.message}`);
    }
  },

  // Crear intención de pago
  createPaymentIntent: async (amount, currency = 'usd', customerId, metadata = {}) => {
    try {
      return await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convertir a centavos
        currency,
        customer: customerId,
        metadata,
        automatic_payment_methods: {
          enabled: true
        }
      });
    } catch (error) {
      throw new Error(`Error creating payment intent: ${error.message}`);
    }
  },

  // Crear sesión de checkout
  createCheckoutSession: async (lineItems, successUrl, cancelUrl, customerId, metadata = {}) => {
    try {
      return await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: lineItems,
        mode: 'payment',
        success_url: successUrl,
        cancel_url: cancelUrl,
        customer: customerId,
        metadata
      });
    } catch (error) {
      throw new Error(`Error creating checkout session: ${error.message}`);
    }
  },

  // Crear suscripción
  createSubscription: async (customerId, priceId, metadata = {}) => {
    try {
      return await stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: priceId }],
        metadata
      });
    } catch (error) {
      throw new Error(`Error creating subscription: ${error.message}`);
    }
  },

  // Verificar webhook signature
  verifyWebhookSignature: (payload, signature) => {
    try {
      return stripe.webhooks.constructEvent(
        payload,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (error) {
      throw new Error(`Webhook signature verification failed: ${error.message}`);
    }
  }
};

module.exports = {
  stripe,
  stripeConfig,
  stripeHelpers
};
