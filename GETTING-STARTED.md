# 🚀 Getting Started with wlj-cloud-api

**Complete beginner's guide to using the WLJ Cloud API SDK**

## Step 1: Get Your API Key

1. Go to [WLJ Cloud](https://wlj-cloud.id)
2. Login to your account
3. Navigate to **Profile** → **Settings** → **API Access**
4. Click **Generate API Key**
5. Copy your API key (format: `wlj_live_xxxxxxxxxxxxx`)
6. ⚠️ **Keep it secret!** Never share or commit to Git

## Step 2: Install the Package

Open your terminal and run:

```bash
npm install wlj-cloud-api
```

That's it! The package has **zero dependencies**, so it installs instantly.

## Step 3: Your First API Call

Create a file `test.js`:

```javascript
const WLJCloud = require('wlj-cloud-api');

// Initialize the client
const client = new WLJCloud({
  apiKey: 'wlj_live_your_api_key_here'
});

// Make your first API call
async function main() {
  try {
    const account = await client.account.getInfo();
    console.log('✅ Connected!');
    console.log('Username:', account.data.username);
    console.log('Balance: Rp', account.data.balance.toLocaleString());
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

main();
```

Run it:
```bash
node test.js
```

**Success!** 🎉 You just made your first API call!

## Step 4: Common Tasks

### A. List Available VPS Packages

```javascript
const packages = await client.packages.list({ type: 'linux' });

packages.data.forEach(pkg => {
  console.log(`${pkg.name} - Rp ${pkg.monthly_price}/month`);
  console.log(`  CPU: ${pkg.cpu} cores, RAM: ${pkg.ram}MB`);
  console.log(`  Stock: ${pkg.stock} available\n`);
});
```

### B. Create a New VPS

```javascript
const order = await client.orders.create({
  vm_name: 'my-first-server',
  serverid: 'jakarta-1',
  osid: 'ubuntu-os-id',        // Get from OS templates
  package_id: 'package-id',    // Get from packages list
  billing_cycle: 'monthly'
});

console.log('Order created:', order.data.orderid);
```

### C. Check Your VPS List

```javascript
const orders = await client.orders.list({ status: 'active' });

orders.data.forEach(vm => {
  console.log(`${vm.vm_name} - ${vm.ipvm}`);
  console.log(`  Status: ${vm.status}`);
  console.log(`  Expires: ${new Date(vm.expired_at).toLocaleDateString()}\n`);
});
```

### D. Restart a VPS

```javascript
await client.vmPower.restart('your-order-id');
console.log('VPS restarting...');
```

## Step 5: Environment Variables (Recommended)

Don't hardcode your API key! Use environment variables:

**1. Create `.env` file:**
```bash
WLJ_API_KEY=wlj_live_your_api_key_here
```

**2. Add to `.gitignore`:**
```
.env
```

**3. Use in code:**
```javascript
const client = new WLJCloud({
  apiKey: process.env.WLJ_API_KEY
});
```

**4. Run with:**
```bash
# Linux/Mac
export WLJ_API_KEY=wlj_live_xxx
node test.js

# Windows PowerShell
$env:WLJ_API_KEY="wlj_live_xxx"
node test.js
```

## Step 6: Handle Errors

Always wrap API calls in try-catch:

```javascript
const { errors } = require('wlj-cloud-api');

try {
  const order = await client.orders.create({ ... });
} catch (error) {
  if (error instanceof errors.InsufficientBalanceError) {
    console.error('Not enough balance! Please top up.');
  } else if (error instanceof errors.ValidationError) {
    console.error('Invalid parameters:', error.message);
  } else {
    console.error('Error:', error.message);
  }
}
```

## Complete Beginner Example

Here's a complete working example:

```javascript
const WLJCloud = require('wlj-cloud-api');

const client = new WLJCloud({
  apiKey: process.env.WLJ_API_KEY || 'wlj_live_your_key'
});

async function createMyFirstVPS() {
  try {
    // Step 1: Check balance
    console.log('1️⃣  Checking balance...');
    const account = await client.account.getInfo();
    console.log(`Balance: Rp ${account.data.balance.toLocaleString()}\n`);

    // Step 2: Find packages
    console.log('2️⃣  Finding packages...');
    const packages = await client.packages.list({ type: 'linux' });
    const cheapest = packages.data
      .filter(p => p.stock > 0)
      .sort((a, b) => a.monthly_price - b.monthly_price)[0];
    
    console.log(`Selected: ${cheapest.name}`);
    console.log(`Price: Rp ${cheapest.monthly_price}\n`);

    // Step 3: Get OS templates
    console.log('3️⃣  Getting OS templates...');
    const templates = await client.servers.getOSTemplates(cheapest.serverid);
    const ubuntu = templates.data.find(os => 
      os.os_name.toLowerCase().includes('ubuntu')
    );
    console.log(`OS: ${ubuntu.os_name}\n`);

    // Step 4: Create order
    console.log('4️⃣  Creating VPS...');
    const order = await client.orders.create({
      vm_name: 'my-first-vps',
      serverid: cheapest.serverid,
      osid: ubuntu.osid,
      package_id: cheapest.package_id,
      billing_cycle: 'monthly'
    });

    console.log('✅ Success!');
    console.log(`Order ID: ${order.data.orderid}`);
    console.log(`VM Name: ${order.data.vm_name}`);
    console.log('\n⏳ Your VPS is being created...');
    console.log('You will receive a webhook when it\'s ready!');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

createMyFirstVPS();
```

## 📚 Learn More

### Documentation
- **README.md** - Full API reference
- **QUICK-REFERENCE.md** - Quick lookup
- **examples/** - More examples

### Next Steps
1. ✅ Read the [Quick Reference](QUICK-REFERENCE.md)
2. ✅ Try the [examples](examples/)
3. ✅ Set up [webhook handling](examples/webhook-handler.js)
4. ✅ Build your application!

## 💡 Tips

### Tip 1: Start Small
Don't try to use all features at once. Start with:
1. Get account info
2. List packages
3. Create one VPS
4. Learn from there

### Tip 2: Use Examples
Copy from the `examples/` folder. They're ready to use!

### Tip 3: Check Balance First
Always check your balance before creating orders:
```javascript
const account = await client.account.getInfo();
if (account.data.balance < 50000) {
  console.log('Please top up first!');
}
```

### Tip 4: Handle Errors
Always use try-catch for API calls. Network issues happen!

### Tip 5: Use Webhooks
For production apps, use webhooks instead of polling:
```javascript
// See examples/webhook-handler.js
```

## 🆘 Getting Help

### Common Issues

**"Invalid API key"**
- Check your API key starts with `wlj_live_` or `wlj_test_`
- Verify it's copied correctly (no spaces)
- Generate a new one if needed

**"Insufficient balance"**
- Top up your account at wlj-cloud.id
- Check balance: `client.account.getInfo()`

**"Package out of stock"**
- Check stock: `packages.data.filter(p => p.stock > 0)`
- Try different server location

**"Network error"**
- Check internet connection
- SDK will auto-retry failed requests

### Resources
- 📖 [Full Documentation](README.md)
- 🌐 [API Docs](https://wlj-cloud.id/api-docs)
- 💬 WLJ Cloud Support

## ✨ You're Ready!

Congratulations! You now know how to:
- ✅ Install the SDK
- ✅ Make API calls
- ✅ Create VPS orders
- ✅ Handle errors
- ✅ Use environment variables

**Now go build something awesome!** 🚀

---

Need more help? Check out the [examples](examples/) folder!
