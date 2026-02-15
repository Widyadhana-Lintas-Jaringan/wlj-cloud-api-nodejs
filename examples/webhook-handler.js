const express = require('express');
const WLJCloud = require('../index');

/**
 * Example: Webhook handler with signature verification
 * 
 * This example shows how to:
 * 1. Verify webhook signatures
 * 2. Handle different webhook events
 * 3. Process webhooks asynchronously
 */

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.WLJ_API_KEY || 'wlj_live_your_api_key_here';

const client = new WLJCloud({ apiKey: API_KEY });
const { WebhookHelper } = WLJCloud;

// Webhook endpoint with verification middleware
app.post('/webhook',
  express.json(),
  WebhookHelper.middleware(API_KEY, { maxAge: 300 }), // 5 minutes max age
  async (req, res) => {
    // Respond immediately to acknowledge receipt
    res.status(200).json({ received: true });

    // Process webhook asynchronously
    processWebhook(req.body).catch(error => {
      console.error('Webhook processing error:', error);
    });
  }
);

// Manual webhook verification example (without middleware)
app.post('/webhook-manual', express.json(), async (req, res) => {
  const signature = req.headers['x-webhook-signature'];
  const timestamp = req.headers['x-webhook-timestamp'];

  // Verify signature and timestamp
  const verification = WebhookHelper.verify({
    apiKey: API_KEY,
    signature,
    timestamp,
    payload: req.body,
    maxAge: 300 // 5 minutes
  });

  if (!verification.valid) {
    console.error('❌ Invalid webhook:', verification.error);
    return res.status(401).json({ error: verification.error });
  }

  res.status(200).json({ received: true });
  processWebhook(req.body).catch(console.error);
});

/**
 * Process webhook events
 */
async function processWebhook(payload) {
  const { event_type, timestamp, data } = payload;

  console.log(`\n📨 Webhook received: ${event_type}`);
  console.log(`⏰ Timestamp: ${new Date(timestamp).toLocaleString()}`);

  try {
    switch (event_type) {
      case 'vm_created':
        await handleVMCreated(data);
        break;

      case 'order_created':
        await handleOrderCreated(data);
        break;

      case 'vm_status_changed':
        await handleVMStatusChanged(data);
        break;

      case 'vm_suspended':
        await handleVMSuspended(data);
        break;

      case 'vm_unsuspended':
        await handleVMUnsuspended(data);
        break;

      case 'vm_reinstalled':
        await handleVMReinstalled(data);
        break;

      case 'vm_terminated':
        await handleVMTerminated(data);
        break;

      case 'package_stock_updated':
        await handlePackageStockUpdated(data);
        break;

      case 'port_forward_created':
        await handlePortForwardCreated(data);
        break;

      default:
        console.log(`ℹ️  Unhandled event type: ${event_type}`);
        console.log('Data:', JSON.stringify(data, null, 2));
    }
  } catch (error) {
    console.error(`Error processing ${event_type}:`, error.message);
  }
}

/**
 * Event handlers
 */

async function handleVMCreated(data) {
  console.log('✅ VM Created Successfully!');
  console.log(`Order ID: ${data.order_id}`);
  console.log(`Package: ${data.package_name}`);
  console.log(`OS: ${data.os}`);
  console.log(`IP Address: ${data.ip_address}`);
  console.log(`Username: ${data.username_vm}`);
  console.log(`Password: ${data.password}`);
  console.log(`Expires: ${new Date(data.expires_at).toLocaleString()}`);

  // TODO: Send email to customer with VM details
  // TODO: Update database with VM credentials
  // TODO: Log to monitoring system
}

async function handleOrderCreated(data) {
  console.log('📝 New Order Created');
  console.log(`Order ID: ${data.orderid}`);
  console.log(`VM Name: ${data.vm_name}`);
  console.log(`Status: ${data.status}`);
  console.log(`Price: Rp ${data.price.toLocaleString()}`);

  // TODO: Send order confirmation email
  // TODO: Update database
}

async function handleVMStatusChanged(data) {
  console.log('🔄 VM Status Changed');
  console.log(`Order ID: ${data.order_id}`);
  console.log(`Old Status: ${data.old_status}`);
  console.log(`New Status: ${data.new_status}`);

  // TODO: Update monitoring dashboard
  // TODO: Notify customer if needed
}

async function handleVMSuspended(data) {
  console.log('⚠️  VM Suspended');
  console.log(`Order ID: ${data.order_id}`);
  console.log(`Reason: ${data.note}`);

  // TODO: Send urgent notification to customer
  // TODO: Update billing system
}

async function handleVMUnsuspended(data) {
  console.log('✅ VM Unsuspended');
  console.log(`Order ID: ${data.order_id}`);
  console.log(`Status: ${data.status}`);

  // TODO: Notify customer that service is restored
}

async function handleVMReinstalled(data) {
  console.log('🔄 VM Reinstalled');
  console.log(`Order ID: ${data.order_id}`);
  console.log(`Old OS: ${data.old_os}`);
  console.log(`New OS: ${data.new_os}`);
  console.log(`New Password: ${data.password}`);

  // TODO: Send new credentials to customer
  // TODO: Log reinstall in audit trail
}

async function handleVMTerminated(data) {
  console.log('🗑️  VM Terminated');
  console.log(`Order ID: ${data.order_id}`);
  console.log(`Reason: ${data.note}`);

  // TODO: Archive VM data
  // TODO: Remove from monitoring
  // TODO: Update billing records
}

async function handlePackageStockUpdated(data) {
  console.log('📦 Package Stock Updated');
  console.log(`Package: ${data.package_name}`);
  console.log(`Old Stock: ${data.old_stock}`);
  console.log(`New Stock: ${data.new_stock}`);
  console.log(`Action: ${data.action}`);

  // TODO: Update website package availability
  // TODO: Enable/disable package in ordering system
}

async function handlePortForwardCreated(data) {
  console.log('🔀 Port Forward Created');
  console.log(`Order ID: ${data.order_id}`);
  console.log(`${data.public_ip}:${data.public_port} → ${data.private_ip}:${data.private_port}`);
  console.log(`Protocol: ${data.protocol}`);

  // TODO: Update firewall documentation
  // TODO: Notify customer
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'WLJ Cloud Webhook Handler',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Webhook server running on port ${PORT}`);
  console.log(`📨 Webhook endpoint: http://localhost:${PORT}/webhook`);
  console.log(`🔐 Signature verification: enabled`);
  console.log(`\nConfigure this URL in your WLJ Cloud dashboard:\n`);
  console.log(`   https://yourdomain.com/webhook\n`);
  console.log('Press Ctrl+C to stop\n');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n👋 Shutting down gracefully...');
  process.exit(0);
});
