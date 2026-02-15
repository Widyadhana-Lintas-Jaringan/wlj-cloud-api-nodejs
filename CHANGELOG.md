# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-02-15

### Added
- Initial release of wlj-cloud-api
- Complete WLJ Cloud API coverage for all endpoints
- Account management (info, transactions)
- Server and OS template management
- Package/plan browsing
- Order management (create, list, get, extend, reinstall)
- VM power controls (start, stop, restart, shutdown)
- Port forwarding for NAT VMs
- Job status tracking with polling
- VNC console access (HTTP and WebSocket methods)
- Automatic retry logic with exponential backoff
- Rate limiting handling
- Webhook signature verification utilities
- Express middleware for webhook verification
- Comprehensive error handling with custom error types
- Full async/await support
- Detailed JSDoc documentation
- Multiple usage examples
- README with complete API reference

### Features
- ✅ All API endpoints implemented
- ✅ Automatic request retries on failure
- ✅ Rate limit handling with exponential backoff
- ✅ Webhook verification helpers
- ✅ Clean, modular architecture
- ✅ No external dependencies (uses only Node.js built-ins)
- ✅ Works with Node.js 14+

### Security
- HMAC-SHA256 webhook signature verification
- Timing-safe signature comparison
- Timestamp validation to prevent replay attacks
