const https = require('https');
const http = require('http');
const { URL } = require('url');
const {
  WLJCloudError,
  AuthenticationError,
  RateLimitError,
  ValidationError,
  NotFoundError,
  InsufficientBalanceError
} = require('../errors');

/**
 * HTTP request handler with retry logic and error handling
 */
class RequestHandler {
  constructor(apiKey, options = {}) {
    this.apiKey = apiKey;
    this.baseURL = options.baseURL || 'https://api.wlj-cloud.id/api/v1';
    this.timeout = options.timeout || 30000;
    this.maxRetries = options.maxRetries || 3;
    this.retryDelay = options.retryDelay || 1000;
  }

  /**
   * Make an HTTP request with retry logic
   * @param {string} method - HTTP method
   * @param {string} path - API endpoint path
   * @param {Object} data - Request body data
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Response data
   */
  async request(method, path, data = null, options = {}) {
    // Remove leading slash from path if present
    const cleanPath = path.startsWith('/') ? path.slice(1) : path;
    const fullUrl = `${this.baseURL}${this.baseURL.endsWith('/') ? '' : '/'}${cleanPath}`;
    const url = new URL(fullUrl);
    const protocol = url.protocol === 'https:' ? https : http;

    const requestOptions = {
      method: method.toUpperCase(),
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'wlj-cloud-api-nodejs/1.0.0',
        ...options.headers
      },
      timeout: this.timeout
    };

    let attempt = 0;
    let lastError = null;

    while (attempt < this.maxRetries) {
      try {
        const response = await this._makeRequest(protocol, requestOptions, data);
        return response;
      } catch (error) {
        lastError = error;
        attempt++;

        // Don't retry on authentication or validation errors
        if (
          error instanceof AuthenticationError ||
          error instanceof ValidationError ||
          error instanceof NotFoundError ||
          error instanceof InsufficientBalanceError
        ) {
          throw error;
        }

        // Handle rate limiting with exponential backoff
        if (error instanceof RateLimitError) {
          const delay = error.retryAfter
            ? error.retryAfter * 1000
            : this.retryDelay * Math.pow(2, attempt - 1);
          
          if (attempt < this.maxRetries) {
            await this._sleep(delay);
            continue;
          }
        }

        // Retry on network errors or 5xx errors
        if (attempt < this.maxRetries) {
          await this._sleep(this.retryDelay * Math.pow(2, attempt - 1));
          continue;
        }
      }
    }

    throw lastError || new WLJCloudError('Request failed after maximum retries');
  }

  /**
   * Make the actual HTTP request
   * @private
   */
  _makeRequest(protocol, requestOptions, data) {
    return new Promise((resolve, reject) => {
      const req = protocol.request(requestOptions, (res) => {
        let body = '';

        res.on('data', (chunk) => {
          body += chunk;
        });

        res.on('end', () => {
          try {
            const jsonResponse = body ? JSON.parse(body) : {};

            // Extract rate limit headers
            const rateLimitInfo = {
              limit: res.headers['ratelimit-limit'],
              remaining: res.headers['ratelimit-remaining'],
              reset: res.headers['ratelimit-reset'],
              policy: res.headers['ratelimit-policy']
            };

            // Handle different status codes
            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve({
                ...jsonResponse,
                _rateLimit: rateLimitInfo
              });
            } else if (res.statusCode === 401) {
              reject(new AuthenticationError(
                jsonResponse.error?.message || 'Invalid API key or unauthorized'
              ));
            } else if (res.statusCode === 429) {
              reject(new RateLimitError(
                jsonResponse.error?.message || 'Rate limit exceeded',
                parseInt(rateLimitInfo.reset) || null
              ));
            } else if (res.statusCode === 400) {
              const errorCode = jsonResponse.error?.code;
              if (errorCode === 'INSUFFICIENT_BALANCE') {
                reject(new InsufficientBalanceError(
                  jsonResponse.error?.message || 'Insufficient balance'
                ));
              } else {
                reject(new ValidationError(
                  jsonResponse.error?.message || 'Invalid request parameters'
                ));
              }
            } else if (res.statusCode === 404) {
              reject(new NotFoundError(
                jsonResponse.error?.message || 'Resource not found'
              ));
            } else {
              reject(new WLJCloudError(
                jsonResponse.error?.message || `Request failed with status ${res.statusCode}`,
                jsonResponse.error?.code,
                res.statusCode
              ));
            }
          } catch (parseError) {
            reject(new WLJCloudError(
              `Failed to parse response: ${parseError.message}`,
              'PARSE_ERROR',
              res.statusCode
            ));
          }
        });
      });

      req.on('timeout', () => {
        req.destroy();
        reject(new WLJCloudError('Request timeout', 'TIMEOUT'));
      });

      req.on('error', (error) => {
        reject(new WLJCloudError(
          `Network error: ${error.message}`,
          'NETWORK_ERROR'
        ));
      });

      if (data) {
        req.write(JSON.stringify(data));
      }

      req.end();
    });
  }

  /**
   * Sleep for a specified duration
   * @private
   */
  _sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * GET request
   */
  async get(path, query = null) {
    if (query) {
      const params = new URLSearchParams(query);
      path = `${path}?${params.toString()}`;
    }
    return this.request('GET', path);
  }

  /**
   * POST request
   */
  async post(path, data) {
    return this.request('POST', path, data);
  }

  /**
   * PUT request
   */
  async put(path, data) {
    return this.request('PUT', path, data);
  }

  /**
   * DELETE request
   */
  async delete(path) {
    return this.request('DELETE', path);
  }
}

module.exports = RequestHandler;
