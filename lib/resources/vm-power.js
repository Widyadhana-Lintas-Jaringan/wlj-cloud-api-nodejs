/**
 * VM Power resource - Control VM power state
 */
class VMPower {
  constructor(requestHandler) {
    this.request = requestHandler;
  }

  /**
   * Start a VM
   * @param {string} orderId - Order UUID
   * @returns {Promise<Object>} Job information for tracking
   * @example
   * const job = await client.vmPower.start('674801fe-6b03-4a11-8e2f-e93e66a39b57');
   * console.log(job.data.jobId);
   */
  async start(orderId) {
    if (!orderId) {
      throw new Error('Order ID is required');
    }
    return this.request.post(`/orders/${orderId}/start`);
  }

  /**
   * Force stop a VM (hard stop, like pulling the power cable)
   * @param {string} orderId - Order UUID
   * @returns {Promise<Object>} Job information for tracking
   * @example
   * const job = await client.vmPower.stop('674801fe-6b03-4a11-8e2f-e93e66a39b57');
   */
  async stop(orderId) {
    if (!orderId) {
      throw new Error('Order ID is required');
    }
    return this.request.post(`/orders/${orderId}/stop`);
  }

  /**
   * Gracefully shutdown a VM (OS will shutdown properly)
   * @param {string} orderId - Order UUID
   * @returns {Promise<Object>} Job information for tracking
   * @example
   * const job = await client.vmPower.shutdown('674801fe-6b03-4a11-8e2f-e93e66a39b57');
   */
  async shutdown(orderId) {
    if (!orderId) {
      throw new Error('Order ID is required');
    }
    return this.request.post(`/orders/${orderId}/shutdown`);
  }

  /**
   * Restart a VM
   * @param {string} orderId - Order UUID
   * @returns {Promise<Object>} Job information for tracking
   * @example
   * const job = await client.vmPower.restart('674801fe-6b03-4a11-8e2f-e93e66a39b57');
   */
  async restart(orderId) {
    if (!orderId) {
      throw new Error('Order ID is required');
    }
    return this.request.post(`/orders/${orderId}/restart`);
  }
}

module.exports = VMPower;
