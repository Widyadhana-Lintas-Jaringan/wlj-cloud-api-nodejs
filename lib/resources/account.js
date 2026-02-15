/**
 * Account resource - Manage account information and transactions
 */
class Account {
  constructor(requestHandler) {
    this.request = requestHandler;
  }

  /**
   * Get account information
   * @returns {Promise<Object>} Account information including balance, email, role, etc.
   * @example
   * const accountInfo = await client.account.getInfo();
   * console.log(accountInfo.data.balance); // Account balance in Rupiah
   */
  async getInfo() {
    return this.request.get('/account/info');
  }

  /**
   * Get transaction history with pagination
   * @param {Object} options - Query options
   * @param {number} options.limit - Number of items per page (default: 10)
   * @param {number} options.offset - Offset for pagination (default: 0)
   * @param {string} options.type - Filter by type: order, renewal, deposit, refund
   * @returns {Promise<Object>} List of transactions with pagination info
   * @example
   * const transactions = await client.account.getTransactions({
   *   limit: 20,
   *   offset: 0,
   *   type: 'order'
   * });
   */
  async getTransactions(options = {}) {
    return this.request.get('/account/transactions', options);
  }
}

module.exports = Account;
