/**
 * Console resource - VNC console access
 */
class Console {
  constructor(requestHandler) {
    this.request = requestHandler;
  }

  /**
   * Create a VNC console ticket
   * @param {Object} data - Console ticket request data
   * @param {string} data.orderid - Order UUID
   * @param {string} data.method - Access method: 'http' or 'websocket' (default: 'http')
   * @returns {Promise<Object>} Console ticket with access URL
   * @example
   * // HTTP method - direct browser access
   * const ticket = await client.console.createTicket({
   *   orderid: 'bea2eda4-f186-46f9-ab6a-7bb44727d48d',
   *   method: 'http'
   * });
   * console.log(ticket.data.http_url); // Redirect user to this URL
   * 
   * @example
   * // WebSocket method - for custom integration
   * const ticket = await client.console.createTicket({
   *   orderid: 'bea2eda4-f186-46f9-ab6a-7bb44727d48d',
   *   method: 'websocket'
   * });
   * console.log(ticket.data.websocket_url); // Use with noVNC client
   */
  async createTicket(data) {
    if (!data.orderid) {
      throw new Error('orderid is required');
    }

    const method = data.method || 'http';
    if (!['http', 'websocket'].includes(method)) {
      throw new Error('method must be http or websocket');
    }

    return this.request.post('/vnc/ticket/request', {
      orderid: data.orderid,
      method: method
    });
  }
}

module.exports = Console;
