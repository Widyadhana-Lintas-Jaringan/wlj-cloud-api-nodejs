/**
 * Servers resource - Manage servers and OS templates
 */
class Servers {
  constructor(requestHandler) {
    this.request = requestHandler;
  }

  /**
   * Get all available servers
   * @returns {Promise<Object>} List of all servers
   * @example
   * const servers = await client.servers.list();
   * console.log(servers.data); // Array of servers
   */
  async list() {
    return this.request.get('/servers');
  }

  /**
   * Get OS templates for a specific server
   * @param {string} serverId - Server ID
   * @returns {Promise<Object>} List of OS templates available for the server
   * @example
   * const templates = await client.servers.getOSTemplates('jakarta-1');
   * console.log(templates.data); // Array of OS templates
   */
  async getOSTemplates(serverId) {
    if (!serverId) {
      throw new Error('Server ID is required');
    }
    return this.request.get(`/servers/${serverId}/os-templates`);
  }
}

module.exports = Servers;
