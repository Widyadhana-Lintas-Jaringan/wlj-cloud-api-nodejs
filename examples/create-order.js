const WLJCloud = require('../index');

/**
 * Example: Create a new VPS order
 */

async function createOrder() {
  const client = new WLJCloud({
    apiKey: process.env.WLJ_API_KEY || 'wlj_live_your_api_key_here'
  });

  try {
    console.log('🚀 Creating new VPS order...\n');

    // Step 1: Check balance
    console.log('Step 1: Checking account balance...');
    const account = await client.account.getInfo();
    console.log(`Current balance: Rp ${account.data.balance.toLocaleString()}\n`);

    // Step 2: Get available packages
    console.log('Step 2: Finding available packages...');
    const packages = await client.packages.list({ type: 'linux' });
    const availablePackages = packages.data.filter(p => p.stock > 0 && p.is_active);
    
    if (availablePackages.length === 0) {
      console.log('❌ No packages available at the moment.');
      return;
    }

    const selectedPackage = availablePackages[0];
    console.log(`Selected package: ${selectedPackage.name}`);
    console.log(`Price: Rp ${selectedPackage.monthly_price?.toLocaleString()}/month\n`);

    // Step 3: Get OS templates
    console.log('Step 3: Getting OS templates...');
    const templates = await client.servers.getOSTemplates(selectedPackage.serverid);
    const ubuntuOS = templates.data.find(os => os.os_name.toLowerCase().includes('ubuntu'));
    
    if (!ubuntuOS) {
      console.log('❌ Ubuntu OS template not found.');
      return;
    }

    console.log(`Selected OS: ${ubuntuOS.os_name}\n`);

    // Step 4: Create the order
    console.log('Step 4: Creating order...');
    const order = await client.orders.create({
      vm_name: `test-server-${Date.now()}`,
      serverid: selectedPackage.serverid,
      osid: ubuntuOS.osid,
      package_id: selectedPackage.package_id,
      billing_cycle: 'monthly'
    });

    console.log('✅ Order created successfully!');
    console.log(`Order ID: ${order.data.orderid}`);
    console.log(`VM Name: ${order.data.vm_name}`);
    console.log(`Status: ${order.data.status}`);
    console.log(`Price: Rp ${order.data.price.toLocaleString()}`);
    console.log(`Expires: ${new Date(order.data.expired_at).toLocaleString()}\n`);

    console.log('ℹ️  Your VM is being created. This may take a few minutes.');
    console.log('You will receive a webhook notification when it\'s ready.');
    console.log(`\nTo check order status, use: client.orders.get('${order.data.orderid}')`);

    return order;

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.name === 'InsufficientBalanceError') {
      console.error('💰 Please top up your balance first.');
    } else if (error.name === 'ValidationError') {
      console.error('⚠️  Invalid parameters:', error.message);
    }
    throw error;
  }
}

// Run the example
if (require.main === module) {
  createOrder().catch(console.error);
}

module.exports = createOrder;
