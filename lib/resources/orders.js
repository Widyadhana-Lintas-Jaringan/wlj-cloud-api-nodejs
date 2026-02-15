/**
 * Orders resource - Manage VM orders
 */
class Orders {
  constructor(requestHandler) {
    this.request = requestHandler;
  }

  /**
   * Create a new VM order
   * @param {Object} data - Order data
   * @param {string} data.vm_name - Name for the VM
   * @param {string} data.serverid - Server ID where VM will be created
   * @param {string} data.osid - OS template UUID
   * @param {string} data.package_id - Package UUID
   * @param {string} data.billing_cycle - Billing cycle: daily, weekly, or monthly
   * @returns {Promise<Object>} Created order information
   * @example
   * const order = await client.orders.create({
   *   vm_name: 'my-vps-server',
   *   serverid: 'jakarta-1',
   *   osid: '3cd7fdd4-802c-4af6-8efd-a8935d4a031f',
   *   package_id: 'f1117f8f-85c3-49f7-8aa0-3b9b531788d0',
   *   billing_cycle: 'monthly'
   * });
   */
  async create(data) {
    const required = ['vm_name', 'serverid', 'osid', 'package_id', 'billing_cycle'];
    for (const field of required) {
      if (!data[field]) {
        throw new Error(`${field} is required`);
      }
    }

    if (!['daily', 'weekly', 'monthly'].includes(data.billing_cycle)) {
      throw new Error('billing_cycle must be daily, weekly, or monthly');
    }

    return this.request.post('/orders/create', data);
  }

  /**
   * Get all orders with pagination
   * @param {Object} options - Query options
   * @param {number} options.limit - Items per page (default: 10)
   * @param {number} options.offset - Offset for pagination (default: 0)
   * @param {string} options.status - Filter by status: pending, active, suspended, expired, cancelled
   * @returns {Promise<Object>} List of orders with pagination
   * @example
   * const orders = await client.orders.list({ limit: 10, status: 'active' });
   */
  async list(options = {}) {
    return this.request.get('/orders', options);
  }

  /**
   * Get order details by ID
   * @param {string} orderId - Order UUID
   * @returns {Promise<Object>} Detailed order information including credentials
   * @example
   * const order = await client.orders.get('674801fe-6b03-4a11-8e2f-e93e66a39b57');
   * console.log(order.data.ipvm); // VM IP address
   * console.log(order.data.passwordvm); // VM password
   */
  async get(orderId) {
    if (!orderId) {
      throw new Error('Order ID is required');
    }
    return this.request.get(`/orders/${orderId}`);
  }

  /**
   * Extend/renew an order
   * @param {string} orderId - Order UUID
   * @param {Object} data - Extension data
   * @param {string} data.billing_cycle - Duration: daily, weekly, or monthly
   * @returns {Promise<Object>} Updated order with new expiry date
   * @example
   * const result = await client.orders.extend('674801fe-6b03-4a11-8e2f-e93e66a39b57', {
   *   billing_cycle: 'monthly'
   * });
   */
  async extend(orderId, data) {
    if (!orderId) {
      throw new Error('Order ID is required');
    }
    if (!data.billing_cycle) {
      throw new Error('billing_cycle is required');
    }
    if (!['daily', 'weekly', 'monthly'].includes(data.billing_cycle)) {
      throw new Error('billing_cycle must be daily, weekly, or monthly');
    }
    return this.request.post(`/orders/${orderId}/extend`, data);
  }

  /**
   * Reinstall VM with a new OS
   * @param {string} orderId - Order UUID
   * @param {Object} data - Reinstall data
   * @param {string} data.osid - New OS template UUID
   * @returns {Promise<Object>} Job information for tracking reinstall progress
   * @example
   * const job = await client.orders.reinstall('674801fe-6b03-4a11-8e2f-e93e66a39b57', {
   *   osid: 'd7618e94-3ce1-4b8c-87c4-6708c2ef4b72'
   * });
   * console.log(job.data.jobId); // Use this to track progress
   */
  async reinstall(orderId, data) {
    if (!orderId) {
      throw new Error('Order ID is required');
    }
    if (!data.osid) {
      throw new Error('osid is required');
    }
    return this.request.post(`/orders/${orderId}/reinstall`, data);
  }
}

module.exports = Orders;
