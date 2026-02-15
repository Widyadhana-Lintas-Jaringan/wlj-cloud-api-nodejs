const WLJCloud = require('../index');

/**
 * Example: VM management operations
 */

async function manageVM() {
  const client = new WLJCloud({
    apiKey: process.env.WLJ_API_KEY || 'wlj_live_your_api_key_here'
  });

  try {
    console.log('🖥️  VM Management Example\n');

    // Get an active order
    console.log('Finding your VMs...');
    const orders = await client.orders.list({ status: 'active', limit: 1 });
    
    if (orders.data.length === 0) {
      console.log('❌ No active VMs found.');
      return;
    }

    const vm = orders.data[0];
    console.log(`\nManaging VM: ${vm.vm_name}`);
    console.log(`Order ID: ${vm.orderid}`);
    console.log(`IP: ${vm.ipvm}`);
    console.log(`Status: ${vm.status}\n`);

    // 1. Restart VM
    console.log('1️⃣  Restarting VM...');
    const restartJob = await client.vmPower.restart(vm.orderid);
    console.log(`✅ Restart initiated. Job ID: ${restartJob.data.jobId}\n`);

    // 2. Wait for job completion
    console.log('Waiting for restart to complete...');
    const completedJob = await client.jobs.waitForCompletion(restartJob.data.jobId, {
      interval: 3000,
      timeout: 120000 // 2 minutes
    });
    console.log(`✅ Restart ${completedJob.data.status}\n`);

    // 3. Get updated VM details
    console.log('2️⃣  Getting VM details...');
    const details = await client.orders.get(vm.orderid);
    console.log(`VM Name: ${details.data.vm_name}`);
    console.log(`IP: ${details.data.ipvm}`);
    console.log(`Username: ${details.data.usernamevm}`);
    console.log(`CPU: ${details.data.cpu} cores`);
    console.log(`RAM: ${details.data.ram}MB`);
    console.log(`Disk: ${details.data.disk}`);
    console.log(`Expires: ${new Date(details.data.expired_at).toLocaleString()}\n`);

    // 4. Check if it's a NAT VM and manage ports
    if (details.data.network_type === 'nat') {
      console.log('3️⃣  Managing port forwarding (NAT VM)...');
      
      // List existing port forwards
      const ports = await client.portForwarding.list(vm.orderid);
      console.log(`Current port forwards: ${ports.data.length}`);
      
      ports.data.forEach(port => {
        console.log(`  - Port ${port.public_port} → ${port.private_port} (${port.protocol})`);
      });

      // Example: Add a new port forward
      // Uncomment to actually create a port forward
      /*
      console.log('\nAdding new port forward...');
      const newPort = await client.portForwarding.create({
        orderid: vm.orderid,
        public_port: 50100, // Use an available port from allocated_ports
        private_port: 3000,
        protocol: 'tcp',
        description: 'Node.js App'
      });
      console.log(`✅ Port forward created: ${newPort.data.public_port}`);
      */
    }

    // 5. Extend order
    console.log('\n4️⃣  Extending order...');
    const extended = await client.orders.extend(vm.orderid, {
      billing_cycle: 'monthly'
    });
    console.log(`✅ Order extended until: ${new Date(extended.data.new_expiry).toLocaleString()}`);
    console.log(`Price paid: Rp ${extended.data.price_paid.toLocaleString()}\n`);

    // 6. Create console ticket
    console.log('5️⃣  Creating VNC console access...');
    const consoleTicket = await client.console.createTicket({
      orderid: vm.orderid,
      method: 'http'
    });
    console.log(`✅ Console URL: ${consoleTicket.data.http_url}`);
    console.log('⚠️  Note: This URL is one-time use only!\n');

    console.log('✅ All operations completed successfully!');

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.name === 'InsufficientBalanceError') {
      console.error('💰 Please top up your balance to extend the order.');
    }
  }
}

// Run the example
if (require.main === module) {
  manageVM().catch(console.error);
}

module.exports = manageVM;
