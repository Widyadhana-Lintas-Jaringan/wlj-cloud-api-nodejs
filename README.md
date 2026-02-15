# WLJ Cloud API - Node.js SDK

[![npm version](https://img.shields.io/npm/v/wlj-cloud-api.svg)](https://www.npmjs.com/package/wlj-cloud-api)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Official Node.js SDK for [WLJ Cloud](https://wlj-cloud.id) Reseller API. Manage VPS servers, orders, and VM operations programmatically with full async/await support.

## Features

✅ **Complete API Coverage** - All endpoints implemented  
✅ **Async/Await** - Full promise-based API  
✅ **Auto Retry** - Built-in retry logic for failed requests  
✅ **Rate Limiting** - Automatic rate limit handling  
✅ **Webhook Verification** - Helper utilities for webhook signatures  
✅ **Clean & Simple** - Easy to use, well-documented API  
✅ **TypeScript Ready** - JSDoc comments for better IDE support  

## Installation

```bash
npm install wlj-cloud-api
```

## Quick Start

```javascript
const WLJCloud = require('wlj-cloud-api');

// Initialize client
const client = new WLJCloud({
  apiKey: 'wlj_live_your_api_key_here'
});

// Get account info
const account = await client.account.getInfo();
console.log(`Balance: Rp ${account.data.balance}`);

// List available packages
const packages = await client.packages.list({ type: 'linux' });
console.log('Available packages:', packages.data);

// Create a new VPS order
const order = await client.orders.create({
  vm_name: 'my-server',
  serverid: 'jakarta-1',
  osid: '3cd7fdd4-802c-4af6-8efd-a8935d4a031f',
  package_id: 'f1117f8f-85c3-49f7-8aa0-3b9b531788d0',
  billing_cycle: 'monthly'
});
console.log('Order created:', order.data.orderid);
```

## Configuration

```javascript
const client = new WLJCloud({
  apiKey: 'wlj_live_your_api_key_here',  // Required
  baseURL: 'https://api.wlj-cloud.id/api/v1',  // Optional
  timeout: 30000,        // Optional, request timeout in ms (default: 30000)
  maxRetries: 3,         // Optional, max retry attempts (default: 3)
  retryDelay: 1000       // Optional, initial retry delay in ms (default: 1000)
});
```

## API Reference

### Account

```javascript
// Get account information
const info = await client.account.getInfo();

// Get transaction history
const transactions = await client.account.getTransactions({
  limit: 20,
  offset: 0,
  type: 'order'  // order, renewal, deposit, refund
});
```

### Servers

```javascript
// List all servers
const servers = await client.servers.list();

// Get OS templates for a server
const templates = await client.servers.getOSTemplates('jakarta-1');
```

### Packages

```javascript
// List all packages
const packages = await client.packages.list({
  serverid: 'jakarta-1',  // Optional filter
  type: 'linux'           // Optional: linux or windows
});

// Get package details
const pkg = await client.packages.get('package-uuid');
```

### Orders

```javascript
// Create new order
const order = await client.orders.create({
  vm_name: 'my-vps-server',
  serverid: 'jakarta-1',
  osid: 'os-template-uuid',
  package_id: 'package-uuid',
  billing_cycle: 'monthly'  // daily, weekly, or monthly
});

// List orders
const orders = await client.orders.list({
  limit: 10,
  offset: 0,
  status: 'active'  // pending, active, suspended, expired, cancelled
});

// Get order details
const orderDetails = await client.orders.get('order-uuid');
console.log('VM IP:', orderDetails.data.ipvm);
console.log('Password:', orderDetails.data.passwordvm);

// Extend/renew order
const renewed = await client.orders.extend('order-uuid', {
  billing_cycle: 'monthly'
});

// Reinstall VM with new OS
const job = await client.orders.reinstall('order-uuid', {
  osid: 'new-os-template-uuid'
});
console.log('Reinstall job:', job.data.jobId);
```

### VM Power Control

```javascript
// Start VM
await client.vmPower.start('order-uuid');

// Stop VM (force stop)
await client.vmPower.stop('order-uuid');

// Graceful shutdown
await client.vmPower.shutdown('order-uuid');

// Restart VM
await client.vmPower.restart('order-uuid');
```

### Port Forwarding (NAT VMs)

```javascript
// Add port forwarding
const portForward = await client.portForwarding.create({
  orderid: 'order-uuid',
  public_port: 50062,
  private_port: 80,
  protocol: 'tcp',  // tcp or udp
  description: 'Web Server'
});

// List port forwards
const rules = await client.portForwarding.list('order-uuid');

// Update port forwarding
await client.portForwarding.update(portForwardId, {
  private_port: 8080,
  description: 'Updated description'
});
```

### Job Status Tracking

```javascript
// Get job status
const job = await client.jobs.get('job-uuid');
console.log('Status:', job.data.status); // pending, processing, completed, failed

// Wait for job completion
const completed = await client.jobs.waitForCompletion('job-uuid', {
  interval: 3000,   // Poll every 3 seconds
  timeout: 600000   // Timeout after 10 minutes
});

if (completed.data.status === 'completed') {
  console.log('Job finished successfully!');
}
```

### VNC Console Access

```javascript
// HTTP method - direct browser access
const ticket = await client.console.createTicket({
  orderid: 'order-uuid',
  method: 'http'
});
console.log('Console URL:', ticket.data.http_url);

// WebSocket method - for custom integration (noVNC)
const wsTicket = await client.console.createTicket({
  orderid: 'order-uuid',
  method: 'websocket'
});
console.log('WebSocket URL:', wsTicket.data.websocket_url);
```

## Webhook Verification

Verify webhook signatures to ensure they came from WLJ Cloud:

```javascript
const { WebhookHelper } = require('wlj-cloud-api');

// Manual verification
const isValid = WebhookHelper.verifySignature(
  'your-api-key',
  req.headers['x-webhook-signature'],
  req.body
);

// Complete verification (signature + timestamp)
const verification = WebhookHelper.verify({
  apiKey: 'your-api-key',
  signature: req.headers['x-webhook-signature'],
  timestamp: req.headers['x-webhook-timestamp'],
  payload: req.body,
  maxAge: 300  // 5 minutes
});

if (verification.valid) {
  // Process webhook
  const { event_type, data } = req.body;
  console.log('Event:', event_type);
}

// Express middleware
const express = require('express');
const app = express();

app.post('/webhook',
  express.json(),
  WebhookHelper.middleware('your-api-key'),
  (req, res) => {
    // Webhook is verified, process it
    const { event_type, data } = req.body;
    console.log('Webhook event:', event_type);
    res.json({ received: true });
  }
);
```

## Error Handling

```javascript
const { errors } = require('wlj-cloud-api');

try {
  await client.orders.create({ /* ... */ });
} catch (error) {
  if (error instanceof errors.AuthenticationError) {
    console.error('Invalid API key');
  } else if (error instanceof errors.InsufficientBalanceError) {
    console.error('Not enough balance');
  } else if (error instanceof errors.RateLimitError) {
    console.error('Rate limit exceeded, retry after:', error.retryAfter);
  } else if (error instanceof errors.ValidationError) {
    console.error('Invalid parameters:', error.message);
  } else {
    console.error('Error:', error.message);
  }
}
```

## Rate Limiting

The SDK automatically handles rate limiting with exponential backoff. Rate limit information is available in responses:

```javascript
const info = await client.account.getInfo();
console.log('Rate limit:', info._rateLimit);
// {
//   limit: '2000',
//   remaining: '1999',
//   reset: '900',
//   policy: '2000;w=900'
// }
```

## Advanced Examples

### Complete Order Flow

```javascript
async function createAndConfigureVPS() {
  // 1. Check balance
  const account = await client.account.getInfo();
  console.log('Balance:', account.data.balance);

  // 2. List available packages
  const packages = await client.packages.list({ type: 'linux' });
  const selectedPackage = packages.data[0];

  // 3. Get OS templates
  const templates = await client.servers.getOSTemplates(selectedPackage.serverid);
  const ubuntuOS = templates.data.find(os => os.os_name === 'Ubuntu');

  // 4. Create order
  const order = await client.orders.create({
    vm_name: 'production-web-server',
    serverid: selectedPackage.serverid,
    osid: ubuntuOS.osid,
    package_id: selectedPackage.package_id,
    billing_cycle: 'monthly'
  });

  console.log('Order created:', order.data.orderid);

  // 5. Wait for VM to be ready (webhook recommended for production)
  // In production, use webhooks instead of polling
  await new Promise(resolve => setTimeout(resolve, 60000)); // Wait 1 minute

  // 6. Get VM details
  const vmDetails = await client.orders.get(order.data.orderid);
  console.log('VM IP:', vmDetails.data.ipvm);
  console.log('VM Password:', vmDetails.data.passwordvm);

  return vmDetails;
}
```

### Webhook Handler (Express)

```javascript
const express = require('express');
const WLJCloud = require('wlj-cloud-api');

const app = express();
const client = new WLJCloud({ apiKey: process.env.WLJ_API_KEY });

app.post('/webhook',
  express.json(),
  WLJCloud.WebhookHelper.middleware(process.env.WLJ_API_KEY),
  async (req, res) => {
    // Respond quickly
    res.json({ received: true });

    // Process webhook asynchronously
    const { event_type, data } = req.body;

    try {
      switch (event_type) {
        case 'vm_created':
          console.log('VM created:', data.order_id);
          console.log('IP:', data.ip_address);
          console.log('Password:', data.password);
          // Send email to customer, update database, etc.
          break;

        case 'vm_suspended':
          console.log('VM suspended:', data.order_id);
          // Notify customer
          break;

        case 'package_stock_updated':
          console.log('Package stock updated:', data.package_name);
          console.log('New stock:', data.new_stock);
          // Update your website's package availability
          break;

        default:
          console.log('Unhandled event:', event_type);
      }
    } catch (error) {
      console.error('Webhook processing error:', error);
    }
  }
);

app.listen(3000, () => {
  console.log('Webhook server listening on port 3000');
});
```

## API Limits

| Endpoint Type | Limit | Window |
|--------------|-------|--------|
| General (Account, Orders, etc) | 2000 requests | 15 minutes |
| Packages | 500 requests | 15 minutes |
| Create Order | 100 requests | 1 hour |

The SDK automatically handles rate limiting and retries requests when necessary.

## Requirements

- Node.js >= 14.0.0
- Valid WLJ Cloud API key

## Getting Your API Key

1. Login to [WLJ Cloud Dashboard](https://wlj-cloud.id)
2. Navigate to Profile/Settings
3. Generate a new API key in the "API Access" section
4. Save your API key securely

## Support

- 📖 [API Documentation](https://wlj-cloud.id/api-docs)
- 🐛 [Report Issues](https://github.com/Widyadhana-Lintas-Jaringan/wlj-cloud-api-nodejs/issues)
- 💬 Contact WLJ Cloud support

## License

MIT License - see LICENSE file for details

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

Made with ❤️ for WLJ Cloud resellers
