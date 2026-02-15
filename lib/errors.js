/**
 * Custom error classes for WLJ Cloud API
 */

class WLJCloudError extends Error {
  constructor(message, code = null, statusCode = null) {
    super(message);
    this.name = 'WLJCloudError';
    this.code = code;
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

class AuthenticationError extends WLJCloudError {
  constructor(message) {
    super(message, 'AUTHENTICATION_ERROR', 401);
    this.name = 'AuthenticationError';
  }
}

class RateLimitError extends WLJCloudError {
  constructor(message, retryAfter = null) {
    super(message, 'RATE_LIMIT_ERROR', 429);
    this.name = 'RateLimitError';
    this.retryAfter = retryAfter;
  }
}

class ValidationError extends WLJCloudError {
  constructor(message) {
    super(message, 'VALIDATION_ERROR', 400);
    this.name = 'ValidationError';
  }
}

class NotFoundError extends WLJCloudError {
  constructor(message) {
    super(message, 'NOT_FOUND_ERROR', 404);
    this.name = 'NotFoundError';
  }
}

class InsufficientBalanceError extends WLJCloudError {
  constructor(message) {
    super(message, 'INSUFFICIENT_BALANCE', 400);
    this.name = 'InsufficientBalanceError';
  }
}

module.exports = {
  WLJCloudError,
  AuthenticationError,
  RateLimitError,
  ValidationError,
  NotFoundError,
  InsufficientBalanceError
};
