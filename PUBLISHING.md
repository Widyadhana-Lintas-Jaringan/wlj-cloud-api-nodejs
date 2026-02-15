# Publishing Guide for wlj-cloud-api

## Prerequisites

1. **npm Account**
   - Create an account at [npmjs.com](https://www.npmjs.com/)
   - Verify your email address

2. **Login to npm**
   ```bash
   npm login
   ```
   Enter your username, password, and email.

## Pre-Publishing Checklist

- [ ] All code is working and tested
- [ ] README.md is complete and accurate
- [ ] Examples are working
- [ ] package.json version is correct
- [ ] LICENSE file is present
- [ ] CHANGELOG.md is updated
- [ ] .npmignore is configured correctly
- [ ] No sensitive data in the code

## Publishing Steps

### 1. Verify Package Contents

Check what will be published:
```bash
npm pack --dry-run
```

This shows all files that will be included in the package.

### 2. Test Locally

Test the package locally before publishing:
```bash
# In the package directory
npm link

# In another project
npm link wlj-cloud-api

# Test it
node -e "const WLJCloud = require('wlj-cloud-api'); console.log(WLJCloud)"
```

### 3. Version Bump

Update version in package.json following [Semantic Versioning](https://semver.org/):

- **Patch** (1.0.0 → 1.0.1): Bug fixes
  ```bash
  npm version patch
  ```

- **Minor** (1.0.0 → 1.1.0): New features (backward compatible)
  ```bash
  npm version minor
  ```

- **Major** (1.0.0 → 2.0.0): Breaking changes
  ```bash
  npm version major
  ```

### 4. Publish to npm

```bash
# Publish public package
npm publish --access public

# Or for scoped package (if you want @yourorg/wlj-cloud-api)
npm publish --access public
```

### 5. Verify Publication

Check your package on npm:
```bash
# View package info
npm view wlj-cloud-api

# Install and test
npm install wlj-cloud-api
```

Visit: https://www.npmjs.com/package/wlj-cloud-api

## Post-Publishing

### 1. Create Git Tag

```bash
git tag v1.0.0
git push origin v1.0.0
```

### 2. Create GitHub Release

1. Go to your repository on GitHub
2. Click "Releases" → "Create a new release"
3. Select the tag you just created
4. Add release notes from CHANGELOG.md
5. Publish release

### 3. Update Documentation

- Add npm badge to README
- Update examples if needed
- Announce on social media / community

## Updating the Package

When you need to publish updates:

```bash
# 1. Make your changes
# 2. Update CHANGELOG.md
# 3. Bump version
npm version patch  # or minor, or major

# 4. Publish
npm publish

# 5. Push to Git
git push origin main --tags
```

## Package Scopes (Optional)

If you want to publish under an organization:

1. **Create scope**: `@yourorg/wlj-cloud-api`

2. **Update package.json**:
   ```json
   {
     "name": "@yourorg/wlj-cloud-api",
     ...
   }
   ```

3. **Publish**:
   ```bash
   npm publish --access public
   ```

## Troubleshooting

### Error: 403 Forbidden

You need to be logged in:
```bash
npm login
```

### Error: Package name taken

Choose a different name or use scoped package:
- `wlj-cloud-sdk`
- `@yourorg/wlj-cloud-api`
- `wljcloud-api`

### Error: Email not verified

Verify your email on npmjs.com

## Best Practices

1. **Always test before publishing**
2. **Use semantic versioning**
3. **Keep CHANGELOG.md updated**
4. **Don't publish broken code**
5. **Tag releases in Git**
6. **Write clear commit messages**
7. **Never publish with API keys or secrets**

## Unpublishing (Emergency Only)

⚠️ **Warning**: Unpublishing is permanent and can break projects that depend on your package.

```bash
# Unpublish a specific version (within 72 hours)
npm unpublish wlj-cloud-api@1.0.0

# Unpublish entire package (within 72 hours)
npm unpublish wlj-cloud-api --force
```

**Better alternative**: Publish a fixed version instead.

## Additional Resources

- [npm Documentation](https://docs.npmjs.com/)
- [Semantic Versioning](https://semver.org/)
- [npm Publishing Guide](https://docs.npmjs.com/packages-and-modules/contributing-packages-to-the-registry)

---

Ready to publish? Run:
```bash
npm publish --access public
```

Good luck! 🚀
