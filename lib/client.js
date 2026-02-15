const RequestHandler = require('./utils/request');
const Account = require('./resources/account');
const Servers = require('./resources/servers');
const Packages = require('./resources/packages');
const Orders = require('./resources/orders');
const VMPower = require('./resources/vm-power');
const PortForwarding = require('./resources/port-forwarding');
const Jobs = require('./resources/jobs');
const Console = require('./resources/console');

/**
 * WLJ Cloud API Client
 */
class WLJCloudClient {
  /**
   * Create a new WLJ Cloud API client
   * @param {Object} config - Configuration options
   * @param {string} config.apiKey - Your WLJ Cloud API key (required)
   * @param {string} config.baseURL - Base URL for API (optional, default: https://api.wlj-cloud.id/api/v1)
   * @param {number} config.timeout - Request timeout in ms (optional, default: 30000)
   * @param {number} config.maxRetries - Maximum number of retries (optional, default: 3)
   * @param {number} config.retryDelay - Initial retry delay in ms (optional, default: 1000)
   * @example
   * const WLJCloud = require('wlj-cloud-api');
   * const client = new WLJCloud({
   *   apiKey: 'wlj_live_your_api_key_here'
   * });
   */
  constructor(config = {}) {
    if (!config.apiKey) {
      throw new Error('API key is required. Get your API key from WLJ Cloud dashboard.');
    }

    // Initialize request handler
    this.requestHandler = new RequestHandler(config.apiKey, {
      baseURL: config.baseURL,
      timeout: config.timeout,
      maxRetries: config.maxRetries,
      retryDelay: config.retryDelay
    });

    // Initialize all resources
    this.account = new Account(this.requestHandler);
    this.servers = new Servers(this.requestHandler);
    this.packages = new Packages(this.requestHandler);
    this.orders = new Orders(this.requestHandler);
    this.vmPower = new VMPower(this.requestHandler);
    this.portForwarding = new PortForwarding(this.requestHandler);
    this.jobs = new Jobs(this.requestHandler);
    this.console = new Console(this.requestHandler);
  }

  /**
   * Get the current API key
   * @returns {string} Masked API key
   */
  getApiKey() {
    const key = this.requestHandler.apiKey;
    return key.substring(0, 12) + '***';
  }

  /**
   * Test API connection
   * @returns {Promise<boolean>} True if connection is successful
   * @example
   * const isConnected = await client.testConnection();
   * console.log(isConnected ? 'Connected!' : 'Failed to connect');
   */
  async testConnection() {
    try {
      await this.account.getInfo();
      return true;
    } catch (error) {
      return false;
    }
  }
}

module.exports = WLJCloudClient;
