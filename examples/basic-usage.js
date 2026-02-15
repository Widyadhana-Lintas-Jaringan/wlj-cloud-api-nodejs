const WLJCloud = require('../index');

/**
 * Basic usage example for WLJ Cloud API
 */

async function main() {
  // Initialize client
  const client = new WLJCloud({
    apiKey: process.env.WLJ_API_KEY || 'wlj_live_your_api_key_here'
  });

  try {
    console.log('🚀 WLJ Cloud API - Basic Usage Example\n');

    // Test connection
    console.log('Testing connection...');
    const connected = await client.testConnection();
    console.log(connected ? '✅ Connected!\n' : '❌ Connection failed\n');

    // 1. Get account information
    console.log('📊 Account Information:');
    const account = await client.account.getInfo();
    console.log(`Username: ${account.data.username}`);
    console.log(`Email: ${account.data.email}`);
    console.log(`Balance: Rp ${account.data.balance.toLocaleString()}`);
    console.log(`Role: ${account.data.role}\n`);

    // 2. List servers
    console.log('🖥️  Available Servers:');
    const servers = await client.servers.list();
    servers.data.forEach(server => {
      console.log(`- ${server.server_name} (${server.serverid}) - ${server.location}`);
    });
    console.log('');

    // 3. List packages
    console.log('📦 Available Packages (Linux):');
    const packages = await client.packages.list({ type: 'linux' });
    packages.data.slice(0, 3).forEach(pkg => {
      console.log(`- ${pkg.name}`);
      console.log(`  CPU: ${pkg.cpu} cores | RAM: ${pkg.ram}MB | Disk: ${pkg.disk}`);
      console.log(`  Price: Rp ${pkg.monthly_price?.toLocaleString() || 'N/A'}/month`);
      console.log(`  Stock: ${pkg.stock} available\n`);
    });

    // 4. Get OS templates for a server
    if (servers.data.length > 0) {
      const serverId = servers.data[0].serverid;
      console.log(`🐧 OS Templates for ${servers.data[0].server_name}:`);
      const templates = await client.servers.getOSTemplates(serverId);
      templates.data.forEach(os => {
        console.log(`- ${os.os_name} (${os.type})`);
      });
      console.log('');
    }

    // 5. List your orders
    console.log('📋 Your Orders:');
    const orders = await client.orders.list({ limit: 5 });
    if (orders.data.length === 0) {
      console.log('No orders yet.');
    } else {
      orders.data.forEach(order => {
        console.log(`- ${order.vm_name} (${order.status})`);
        console.log(`  IP: ${order.ipvm}`);
        console.log(`  Expires: ${new Date(order.expired_at).toLocaleDateString()}\n`);
      });
    }

    // 6. Get recent transactions
    console.log('💰 Recent Transactions:');
    const transactions = await client.account.getTransactions({ limit: 5 });
    transactions.data.forEach(tx => {
      console.log(`- ${tx.description}`);
      console.log(`  Amount: Rp ${tx.amount.toLocaleString()}`);
      console.log(`  Date: ${new Date(tx.created_at).toLocaleString()}\n`);
    });

    // Rate limit info
    console.log('⏱️  Rate Limit Info:');
    console.log(`Remaining: ${account._rateLimit.remaining}/${account._rateLimit.limit}`);
    console.log(`Reset in: ${account._rateLimit.reset}s`);

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.code) {
      console.error('Error code:', error.code);
    }
  }
}

// Run the example
main().catch(console.error);
