const WLJCloudClient = require('./lib/client');
const WebhookHelper = require('./lib/utils/webhook');
const {
  WLJCloudError,
  AuthenticationError,
  RateLimitError,
  ValidationError,
  NotFoundError,
  InsufficientBalanceError
} = require('./lib/errors');

// Export main client as default
module.exports = WLJCloudClient;

// Export utilities and errors for advanced usage
module.exports.WebhookHelper = WebhookHelper;
module.exports.errors = {
  WLJCloudError,
  AuthenticationError,
  RateLimitError,
  ValidationError,
  NotFoundError,
  InsufficientBalanceError
};
