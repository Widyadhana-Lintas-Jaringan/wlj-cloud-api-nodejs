# WLJ Cloud API - Quick Reference

## Installation
```bash
npm install wlj-cloud-api
```

## Basic Setup
```javascript
const WLJCloud = require('wlj-cloud-api');
const client = new WLJCloud({ apiKey: 'wlj_live_your_api_key_here' });
```

## Quick Examples

### Get Account Info
```javascript
const account = await client.account.getInfo();
console.log(`Balance: Rp ${account.data.balance}`);
```

### List Packages
```javascript
const packages = await client.packages.list({ type: 'linux' });
```

### Create Order
```javascript
const order = await client.orders.create({
  vm_name: 'my-server',
  serverid: 'jakarta-1',
  osid: 'os-uuid',
  package_id: 'package-uuid',
  billing_cycle: 'monthly'
});
```

### List Orders
```javascript
const orders = await client.orders.list({ status: 'active' });
```

### Get Order Details
```javascript
const order = await client.orders.get('order-uuid');
console.log(`IP: ${order.data.ipvm}`);
console.log(`Password: ${order.data.passwordvm}`);
```

### VM Power Control
```javascript
await client.vmPower.start('order-uuid');
await client.vmPower.stop('order-uuid');
await client.vmPower.restart('order-uuid');
await client.vmPower.shutdown('order-uuid');
```

### Extend Order
```javascript
await client.orders.extend('order-uuid', { billing_cycle: 'monthly' });
```

### Reinstall VM
```javascript
const job = await client.orders.reinstall('order-uuid', { osid: 'new-os-uuid' });
```

### Port Forwarding (NAT)
```javascript
// Add port forward
await client.portForwarding.create({
  orderid: 'order-uuid',
  public_port: 50062,
  private_port: 80,
  protocol: 'tcp'
});

// List port forwards
const ports = await client.portForwarding.list('order-uuid');
```

### Job Status
```javascript
// Get job status
const job = await client.jobs.get('job-uuid');

// Wait for completion
const completed = await client.jobs.waitForCompletion('job-uuid');
```

### VNC Console
```javascript
const ticket = await client.console.createTicket({
  orderid: 'order-uuid',
  method: 'http'
});
console.log(ticket.data.http_url);
```

## Webhook Verification

### Manual Verification
```javascript
const { WebhookHelper } = require('wlj-cloud-api');

const isValid = WebhookHelper.verifySignature(
  'your-api-key',
  req.headers['x-webhook-signature'],
  req.body
);
```

### Express Middleware
```javascript
app.post('/webhook',
  express.json(),
  WebhookHelper.middleware('your-api-key'),
  (req, res) => {
    const { event_type, data } = req.body;
    res.json({ received: true });
  }
);
```

## Error Handling
```javascript
const { errors } = require('wlj-cloud-api');

try {
  await client.orders.create({ ... });
} catch (error) {
  if (error instanceof errors.AuthenticationError) {
    console.error('Invalid API key');
  } else if (error instanceof errors.InsufficientBalanceError) {
    console.error('Not enough balance');
  } else if (error instanceof errors.RateLimitError) {
    console.error('Rate limit exceeded');
  }
}
```

## Common Patterns

### Complete Order Flow
```javascript
// 1. Check balance
const account = await client.account.getInfo();

// 2. Get packages
const packages = await client.packages.list();

// 3. Get OS templates
const templates = await client.servers.getOSTemplates('serverid');

// 4. Create order
const order = await client.orders.create({ ... });

// 5. Get order details (after VM is ready)
const details = await client.orders.get(order.data.orderid);
```

### Manage Existing VM
```javascript
// Get order details
const vm = await client.orders.get('order-uuid');

// Restart
await client.vmPower.restart('order-uuid');

// Extend
await client.orders.extend('order-uuid', { billing_cycle: 'monthly' });

// Get console access
const console = await client.console.createTicket({
  orderid: 'order-uuid',
  method: 'http'
});
```

## API Endpoints Reference

| Resource | Method | Endpoint |
|----------|--------|----------|
| Account Info | `client.account.getInfo()` | GET /account/info |
| Transactions | `client.account.getTransactions()` | GET /account/transactions |
| List Servers | `client.servers.list()` | GET /servers |
| OS Templates | `client.servers.getOSTemplates(id)` | GET /servers/{id}/os-templates |
| List Packages | `client.packages.list()` | GET /packages |
| Package Details | `client.packages.get(id)` | GET /packages/{id} |
| Create Order | `client.orders.create(data)` | POST /orders/create |
| List Orders | `client.orders.list()` | GET /orders |
| Order Details | `client.orders.get(id)` | GET /orders/{id} |
| Extend Order | `client.orders.extend(id, data)` | POST /orders/{id}/extend |
| Reinstall VM | `client.orders.reinstall(id, data)` | POST /orders/{id}/reinstall |
| Start VM | `client.vmPower.start(id)` | POST /orders/{id}/start |
| Stop VM | `client.vmPower.stop(id)` | POST /orders/{id}/stop |
| Restart VM | `client.vmPower.restart(id)` | POST /orders/{id}/restart |
| Shutdown VM | `client.vmPower.shutdown(id)` | POST /orders/{id}/shutdown |
| Add Port Forward | `client.portForwarding.create(data)` | POST /orders/port-forward |
| List Port Forwards | `client.portForwarding.list(id)` | GET /orders/{id}/port-forwards |
| Update Port Forward | `client.portForwarding.update(id, data)` | PUT /orders/port-forward/{id} |
| Job Status | `client.jobs.get(id)` | GET /job/{id} |
| Console Ticket | `client.console.createTicket(data)` | POST /vnc/ticket/request |

## Configuration Options

```javascript
const client = new WLJCloud({
  apiKey: 'required',
  baseURL: 'https://api.wlj-cloud.id/api/v1', // optional
  timeout: 30000,      // optional, default: 30000ms
  maxRetries: 3,       // optional, default: 3
  retryDelay: 1000     // optional, default: 1000ms
});
```

## Environment Variables

```bash
# Set API key
export WLJ_API_KEY=wlj_live_your_api_key_here

# Use in code
const client = new WLJCloud({ apiKey: process.env.WLJ_API_KEY });
```

## Resources

- 📖 [Full Documentation](README.md)
- 🌐 [API Docs](https://wlj-cloud.id/api-docs)
- 💻 [Examples](examples/)
- 🐛 [Issues](https://github.com/Widyadhana-Lintas-Jaringan/wlj-cloud-api-nodejs/issues)
