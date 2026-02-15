const crypto = require('crypto');

/**
 * Webhook verification and handling utilities
 */
class WebhookHelper {
  /**
   * Verify webhook signature
   * @param {string} apiKey - Your WLJ Cloud API key
   * @param {string} signature - The signature from x-webhook-signature header
   * @param {Object|string} payload - The webhook payload (object or JSON string)
   * @returns {boolean} Whether the signature is valid
   */
  static verifySignature(apiKey, signature, payload) {
    try {
      const payloadString = typeof payload === 'string'
        ? payload
        : JSON.stringify(payload);

      const expectedSignature = crypto
        .createHmac('sha256', apiKey)
        .update(payloadString)
        .digest('hex');

      // Timing-safe comparison
      return crypto.timingSafeEqual(
        Buffer.from(signature, 'hex'),
        Buffer.from(expectedSignature, 'hex')
      );
    } catch (error) {
      return false;
    }
  }

  /**
   * Verify webhook timestamp to prevent replay attacks
   * @param {string} timestamp - The timestamp from x-webhook-timestamp header
   * @param {number} maxAge - Maximum age in seconds (default: 300 = 5 minutes)
   * @returns {boolean} Whether the timestamp is valid
   */
  static verifyTimestamp(timestamp, maxAge = 300) {
    try {
      const webhookTime = new Date(timestamp).getTime();
      const currentTime = Date.now();
      const age = (currentTime - webhookTime) / 1000;

      return age >= 0 && age <= maxAge;
    } catch (error) {
      return false;
    }
  }

  /**
   * Verify both signature and timestamp
   * @param {Object} options - Verification options
   * @param {string} options.apiKey - Your WLJ Cloud API key
   * @param {string} options.signature - The signature from x-webhook-signature header
   * @param {string} options.timestamp - The timestamp from x-webhook-timestamp header
   * @param {Object|string} options.payload - The webhook payload
   * @param {number} options.maxAge - Maximum timestamp age in seconds (default: 300)
   * @returns {Object} Verification result
   */
  static verify({ apiKey, signature, timestamp, payload, maxAge = 300 }) {
    const signatureValid = this.verifySignature(apiKey, signature, payload);
    const timestampValid = this.verifyTimestamp(timestamp, maxAge);

    return {
      valid: signatureValid && timestampValid,
      signatureValid,
      timestampValid,
      error: !signatureValid
        ? 'Invalid signature'
        : !timestampValid
        ? 'Invalid or expired timestamp'
        : null
    };
  }

  /**
   * Express/Connect middleware for webhook verification
   * @param {string} apiKey - Your WLJ Cloud API key
   * @param {Object} options - Middleware options
   * @returns {Function} Express middleware
   */
  static middleware(apiKey, options = {}) {
    const maxAge = options.maxAge || 300;

    return (req, res, next) => {
      const signature = req.headers['x-webhook-signature'];
      const timestamp = req.headers['x-webhook-timestamp'];

      if (!signature || !timestamp) {
        return res.status(401).json({
          error: 'Missing webhook signature or timestamp'
        });
      }

      const verification = WebhookHelper.verify({
        apiKey,
        signature,
        timestamp,
        payload: req.body,
        maxAge
      });

      if (!verification.valid) {
        return res.status(401).json({
          error: verification.error
        });
      }

      next();
    };
  }
}

module.exports = WebhookHelper;
