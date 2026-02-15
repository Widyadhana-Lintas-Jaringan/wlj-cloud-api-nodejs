/**
 * Port Forwarding resource - Manage NAT port forwarding rules
 * Note: Only works with NAT VMs
 */
class PortForwarding {
  constructor(requestHandler) {
    this.request = requestHandler;
  }

  /**
   * Add a new port forwarding rule
   * @param {Object} data - Port forwarding configuration
   * @param {string} data.orderid - Order UUID (must be NAT VM)
   * @param {number} data.public_port - Public port to use
   * @param {number} data.private_port - Private port on VM
   * @param {string} data.protocol - Protocol: tcp or udp
   * @param {string} data.description - Optional description
   * @returns {Promise<Object>} Created port forward with job ID
   * @example
   * const portForward = await client.portForwarding.create({
   *   orderid: 'becb8fb1-edd2-4155-a244-1ce0c9443fd1',
   *   public_port: 50062,
   *   private_port: 80,
   *   protocol: 'tcp',
   *   description: 'Web Application'
   * });
   */
  async create(data) {
    const required = ['orderid', 'public_port', 'private_port', 'protocol'];
    for (const field of required) {
      if (!data[field]) {
        throw new Error(`${field} is required`);
      }
    }

    if (!['tcp', 'udp'].includes(data.protocol.toLowerCase())) {
      throw new Error('protocol must be tcp or udp');
    }

    return this.request.post('/orders/port-forward', data);
  }

  /**
   * Get all port forwarding rules for an order
   * @param {string} orderId - Order UUID
   * @returns {Promise<Object>} List of port forwarding rules
   * @example
   * const rules = await client.portForwarding.list('becb8fb1-edd2-4155-a244-1ce0c9443fd1');
   * console.log(rules.data); // Array of port forward rules
   */
  async list(orderId) {
    if (!orderId) {
      throw new Error('Order ID is required');
    }
    return this.request.get(`/orders/${orderId}/port-forwards`);
  }

  /**
   * Update a port forwarding rule
   * @param {number} portForwardId - Port forward rule ID
   * @param {Object} data - Updated configuration
   * @param {number} data.public_port - New public port (optional)
   * @param {number} data.private_port - New private port (optional)
   * @param {string} data.protocol - New protocol: tcp or udp (optional)
   * @param {string} data.description - New description (optional)
   * @returns {Promise<Object>} Updated port forward with job ID
   * @example
   * const updated = await client.portForwarding.update(21, {
   *   private_port: 8080,
   *   description: 'Updated Web Application'
   * });
   */
  async update(portForwardId, data) {
    if (!portForwardId) {
      throw new Error('Port forward ID is required');
    }

    if (data.protocol && !['tcp', 'udp'].includes(data.protocol.toLowerCase())) {
      throw new Error('protocol must be tcp or udp');
    }

    return this.request.put(`/orders/port-forward/${portForwardId}`, data);
  }
}

module.exports = PortForwarding;
