const WLJCloud = require('../index');

/**
 * Example: Advanced error handling
 */

async function demonstrateErrorHandling() {
  const client = new WLJCloud({
    apiKey: process.env.WLJ_API_KEY || 'wlj_live_your_api_key_here'
  });

  const { errors } = WLJCloud;

  console.log('🔧 Error Handling Examples\n');

  // Example 1: Handling authentication errors
  console.log('1️⃣  Authentication Error Example:');
  try {
    const badClient = new WLJCloud({ apiKey: 'invalid_key' });
    await badClient.account.getInfo();
  } catch (error) {
    if (error instanceof errors.AuthenticationError) {
      console.log('✅ Caught authentication error:', error.message);
      console.log('   Action: Please check your API key\n');
    }
  }

  // Example 2: Handling validation errors
  console.log('2️⃣  Validation Error Example:');
  try {
    await client.orders.create({
      vm_name: 'test',
      // Missing required fields
    });
  } catch (error) {
    console.log('✅ Caught validation error:', error.message);
    console.log('   Action: Check required parameters\n');
  }

  // Example 3: Handling not found errors
  console.log('3️⃣  Not Found Error Example:');
  try {
    await client.orders.get('non-existent-uuid');
  } catch (error) {
    if (error instanceof errors.NotFoundError) {
      console.log('✅ Caught not found error:', error.message);
      console.log('   Action: Verify the resource ID\n');
    }
  }

  // Example 4: Handling insufficient balance
  console.log('4️⃣  Insufficient Balance Example:');
  try {
    // This will fail if balance is insufficient
    const packages = await client.packages.list();
    if (packages.data.length > 0) {
      await client.orders.create({
        vm_name: 'expensive-server',
        serverid: packages.data[0].serverid,
        osid: 'dummy-os-id',
        package_id: packages.data[0].package_id,
        billing_cycle: 'monthly'
      });
    }
  } catch (error) {
    if (error instanceof errors.InsufficientBalanceError) {
      console.log('✅ Caught insufficient balance error:', error.message);
      console.log('   Action: Top up your account\n');
    } else {
      console.log('   (Skipped - would need valid parameters)\n');
    }
  }

  // Example 5: Handling rate limit errors
  console.log('5️⃣  Rate Limit Handling:');
  console.log('   The SDK automatically retries rate-limited requests');
  console.log('   with exponential backoff.\n');

  // Example 6: Comprehensive error handler
  console.log('6️⃣  Comprehensive Error Handler Pattern:');
  await comprehensiveErrorHandler(client);
}

/**
 * Comprehensive error handling pattern
 */
async function comprehensiveErrorHandler(client) {
  const { errors } = WLJCloud;

  try {
    // Your API operation here
    const account = await client.account.getInfo();
    console.log(`✅ Success! Balance: Rp ${account.data.balance.toLocaleString()}\n`);

  } catch (error) {
    // Handle specific error types
    if (error instanceof errors.AuthenticationError) {
      console.error('❌ Authentication failed');
      console.error('   → Check your API key');
      console.error('   → Ensure it starts with wlj_live_ or wlj_test_');
      
    } else if (error instanceof errors.RateLimitError) {
      console.error('❌ Rate limit exceeded');
      console.error(`   → Retry after: ${error.retryAfter}s`);
      console.error('   → The SDK will automatically retry');
      
    } else if (error instanceof errors.ValidationError) {
      console.error('❌ Validation error');
      console.error(`   → ${error.message}`);
      console.error('   → Check API documentation for required fields');
      
    } else if (error instanceof errors.NotFoundError) {
      console.error('❌ Resource not found');
      console.error(`   → ${error.message}`);
      console.error('   → Verify the resource ID');
      
    } else if (error instanceof errors.InsufficientBalanceError) {
      console.error('❌ Insufficient balance');
      console.error('   → Top up your account at wlj-cloud.id');
      
    } else if (error instanceof errors.WLJCloudError) {
      // Generic API error
      console.error('❌ API Error');
      console.error(`   → ${error.message}`);
      console.error(`   → Code: ${error.code}`);
      console.error(`   → Status: ${error.statusCode}`);
      
    } else {
      // Unknown error
      console.error('❌ Unexpected error');
      console.error(`   → ${error.message}`);
    }

    // Log for debugging
    if (process.env.NODE_ENV === 'development') {
      console.error('\nFull error object:', error);
    }

    // Optionally: send to error tracking service
    // Sentry.captureException(error);
  }
}

// Run the example
if (require.main === module) {
  demonstrateErrorHandling().catch(console.error);
}

module.exports = demonstrateErrorHandling;
