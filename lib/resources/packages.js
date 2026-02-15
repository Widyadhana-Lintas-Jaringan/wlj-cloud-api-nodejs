/**
 * Packages resource - Manage VPS packages/plans
 */
class Packages {
  constructor(requestHandler) {
    this.request = requestHandler;
  }

  /**
   * Get all available packages
   * @param {Object} options - Filter options
   * @param {string} options.serverid - Filter by server ID
   * @param {string} options.type - Filter by type: linux or windows
   * @returns {Promise<Object>} List of packages
   * @example
   * const packages = await client.packages.list({ serverid: 'jakarta-1', type: 'linux' });
   */
  async list(options = {}) {
    return this.request.get('/packages', options);
  }

  /**
   * Get package details by ID
   * @param {string} packageId - Package UUID
   * @returns {Promise<Object>} Detailed package information
   * @example
   * const pkg = await client.packages.get('48d24c1f-1f03-49f5-90c3-c8138e5aa009');
   * console.log(pkg.data); // Package details
   */
  async get(packageId) {
    if (!packageId) {
      throw new Error('Package ID is required');
    }
    return this.request.get(`/packages/${packageId}`);
  }
}

module.exports = Packages;
