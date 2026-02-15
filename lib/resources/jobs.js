/**
 * Jobs resource - Track asynchronous job status
 */
class Jobs {
  constructor(requestHandler) {
    this.request = requestHandler;
  }

  /**
   * Get job status by ID
   * @param {string} jobId - Job UUID
   * @returns {Promise<Object>} Job status and details
   * @example
   * const job = await client.jobs.get('40b61076-9cfe-46b9-85aa-dab7c88efd13');
   * console.log(job.data.status); // pending, processing, completed, or failed
   */
  async get(jobId) {
    if (!jobId) {
      throw new Error('Job ID is required');
    }
    return this.request.get(`/job/${jobId}`);
  }

  /**
   * Poll job status until completion
   * @param {string} jobId - Job UUID
   * @param {Object} options - Polling options
   * @param {number} options.interval - Polling interval in ms (default: 2000)
   * @param {number} options.timeout - Maximum time to poll in ms (default: 300000 = 5 minutes)
   * @returns {Promise<Object>} Final job status
   * @example
   * const job = await client.jobs.waitForCompletion('40b61076-9cfe-46b9-85aa-dab7c88efd13', {
   *   interval: 3000,
   *   timeout: 600000 // 10 minutes
   * });
   * if (job.data.status === 'completed') {
   *   console.log('Job completed successfully!');
   * }
   */
  async waitForCompletion(jobId, options = {}) {
    const interval = options.interval || 2000;
    const timeout = options.timeout || 300000;
    const startTime = Date.now();

    while (true) {
      const job = await this.get(jobId);
      const status = job.data.status;

      if (status === 'completed' || status === 'failed') {
        return job;
      }

      if (Date.now() - startTime > timeout) {
        throw new Error('Job polling timeout exceeded');
      }

      await new Promise(resolve => setTimeout(resolve, interval));
    }
  }
}

module.exports = Jobs;
