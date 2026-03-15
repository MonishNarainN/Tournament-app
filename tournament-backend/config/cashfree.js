const { CFConfig, CFPaymentGateway, CFEnvironment } = require('cashfree-pg-sdk-nodejs');

// Determine environment from env vars (SANDBOX for testing, PRODUCTION for live)
const env = (process.env.CASHFREE_ENVIRONMENT || 'TEST').toUpperCase() === 'PRODUCTION'
  ? CFEnvironment.PRODUCTION
  : CFEnvironment.SANDBOX;

// Cashfree API version as per SDK docs
const apiVersion = process.env.CASHFREE_API_VERSION || '2022-01-01';

// Credentials
const appId = process.env.CASHFREE_APP_ID;
const secretKey = process.env.CASHFREE_SECRET_KEY;

// Build CFConfig instance
const cfConfig = new CFConfig(env, apiVersion, appId, secretKey);

// Create a single Payment Gateway instance
const paymentGateway = new CFPaymentGateway();

module.exports = {
  cfConfig,
  paymentGateway,
};
