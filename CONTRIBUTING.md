# Contributing to wlj-cloud-api

Thank you for considering contributing to the WLJ Cloud API Node.js SDK!

## How to Contribute

### Reporting Bugs

If you find a bug, please open an issue with:
- A clear title and description
- Steps to reproduce the issue
- Expected vs actual behavior
- Your Node.js version
- Any relevant error messages

### Suggesting Enhancements

Enhancement suggestions are welcome! Please open an issue with:
- A clear description of the enhancement
- Why this would be useful
- Any examples of how it would work

### Pull Requests

1. Fork the repository
2. Create a new branch (`git checkout -b feature/my-feature`)
3. Make your changes
4. Test your changes thoroughly
5. Commit your changes (`git commit -am 'Add new feature'`)
6. Push to the branch (`git push origin feature/my-feature`)
7. Open a Pull Request

### Code Style

- Use clean, readable JavaScript
- Follow existing code style
- Add JSDoc comments for public methods
- Keep functions focused and small
- Use meaningful variable names
- Add examples for new features

### Testing

Before submitting a PR:
- Test your changes with real API calls (if applicable)
- Verify error handling works correctly
- Check that examples still work
- Ensure no breaking changes to existing API

### Documentation

- Update README.md if adding new features
- Add examples to the examples/ folder
- Update JSDoc comments
- Add entries to CHANGELOG.md

## Development Setup

```bash
# Clone the repository
git clone https://github.com/Widyadhana-Lintas-Jaringan/wlj-cloud-api-nodejs.git

# Install dependencies (none currently, but for future)
npm install

# Test with your API key
WLJ_API_KEY=your_key node test-connection.js

# Run examples
WLJ_API_KEY=your_key node examples/basic-usage.js
```

## Project Structure

```
wlj-cloud-api-nodejs/
├── lib/
│   ├── client.js           # Main client class
│   ├── errors.js           # Custom error classes
│   ├── resources/          # API resource modules
│   │   ├── account.js
│   │   ├── servers.js
│   │   ├── packages.js
│   │   ├── orders.js
│   │   ├── vm-power.js
│   │   ├── port-forwarding.js
│   │   ├── jobs.js
│   │   └── console.js
│   └── utils/              # Utility modules
│       ├── request.js      # HTTP request handler
│       └── webhook.js      # Webhook utilities
├── examples/               # Usage examples
├── index.js               # Package entry point
└── README.md              # Documentation
```

## Questions?

If you have any questions, feel free to:
- Open an issue
- Contact WLJ Cloud support
- Check the [API documentation](https://wlj-cloud.id/api-docs)

Thank you for your contributions! 🎉
