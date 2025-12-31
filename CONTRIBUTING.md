# Contributing to GoHighLevel MCP Server

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## How to Contribute

### Reporting Bugs

If you find a bug, please open an issue with:
- Clear title and description
- Steps to reproduce
- Expected vs actual behavior
- Your environment (Node.js version, OS, etc.)
- Any relevant logs or error messages

### Suggesting Features

Feature requests are welcome! Please:
- Check existing issues first to avoid duplicates
- Clearly describe the feature and its use case
- Explain why it would be valuable
- Consider implementation complexity

### Pull Requests

1. **Fork the repository**
   ```bash
   git clone https://github.com/yourusername/ghl-mcp-server.git
   cd ghl-mcp-server
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Write clean, readable code
   - Follow existing code style
   - Add comments for complex logic
   - Update documentation if needed

4. **Test your changes**
   ```bash
   npm run build
   npm test
   ```

5. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: add new feature description"
   ```

   Follow conventional commits:
   - `feat:` new feature
   - `fix:` bug fix
   - `docs:` documentation changes
   - `refactor:` code refactoring
   - `test:` adding tests
   - `chore:` maintenance tasks

6. **Push and create PR**
   ```bash
   git push origin feature/your-feature-name
   ```

   Then open a Pull Request on GitHub with:
   - Clear description of changes
   - Link to related issues
   - Screenshots/examples if applicable

## Development Setup

### Prerequisites
- Node.js 18+
- npm or yarn
- GoHighLevel account for testing
- Git

### Local Development

1. **Clone and install**
   ```bash
   git clone <your-fork>
   cd ghl-mcp-server
   npm install
   ```

2. **Set up environment**
   ```bash
   cp .env.example .env
   # Add your test credentials
   ```

3. **Build and run**
   ```bash
   npm run build
   npm run dev
   ```

4. **Test with MCP Inspector**
   ```bash
   npx @modelcontextprotocol/inspector node dist/index.js
   ```

## Code Style Guidelines

### TypeScript
- Use TypeScript strict mode
- Prefer interfaces over types for object shapes
- Add JSDoc comments for public methods
- Use async/await over promises

### Naming Conventions
- **Files:** kebab-case (`handle-contact.ts`)
- **Classes:** PascalCase (`GoHighLevelMCP`)
- **Functions:** camelCase (`handleContact`)
- **Constants:** UPPER_SNAKE_CASE (`GHL_API_BASE`)

### Code Organization
```typescript
// 1. Imports
import { ... } from "...";

// 2. Type definitions
interface MyInterface {
  ...
}

// 3. Constants
const MY_CONSTANT = "value";

// 4. Main logic
class MyClass {
  ...
}

// 5. Exports
export { MyClass };
```

## Adding New Tools

When adding a new GoHighLevel API tool:

1. **Define the tool in setupToolHandlers()**
   ```typescript
   {
     name: "category_action_name",
     description: "Clear description of what it does",
     inputSchema: {
       type: "object",
       properties: {
         requiredParam: {
           type: "string",
           description: "What this parameter does"
         },
         optionalParam: { type: "string" }
       },
       required: ["requiredParam"]
     }
   }
   ```

2. **Add handler method**
   ```typescript
   private async handleCategory(name: string, args: any) {
     switch (name) {
       case "category_action_name": {
         const res = await this.axiosInstance.post(
           `/api/endpoint`,
           args
         );
         return {
           content: [{
             type: "text",
             text: JSON.stringify(res.data, null, 2)
           }]
         };
       }
       default:
         throw new Error(`Unknown tool: ${name}`);
     }
   }
   ```

3. **Route in CallToolRequestSchema handler**
   ```typescript
   if (name.startsWith("category_")) {
     return await this.handleCategory(name, args);
   }
   ```

4. **Update documentation**
   - Add to README.md tool list
   - Document parameters and return values
   - Add usage example if complex

5. **Test thoroughly**
   - Test with MCP Inspector
   - Test error cases
   - Verify GoHighLevel API response

## Testing

### Manual Testing
```bash
# Build
npm run build

# Test with inspector
npx @modelcontextprotocol/inspector node dist/index.js

# Test specific tool
# (Use MCP Inspector UI)
```

### Test Checklist
- [ ] Tool appears in MCP Inspector
- [ ] Required parameters validated
- [ ] Optional parameters work
- [ ] Success response formatted correctly
- [ ] Error handling works
- [ ] GoHighLevel API called correctly
- [ ] Documentation updated

## Documentation

### What to Document
- New tools and their parameters
- Breaking changes
- Configuration options
- Setup procedures
- Troubleshooting steps

### Where to Document
- **README.md** - Main documentation
- **QUICKSTART.md** - Quick setup guide
- **DEPLOYMENT.md** - Deployment instructions
- **Code comments** - Complex logic
- **JSDoc** - Public APIs

## Release Process

Maintainers will:
1. Review and merge PRs
2. Update version in `package.json`
3. Update CHANGELOG.md
4. Create GitHub release
5. Publish to npm (if applicable)

## Community Guidelines

### Be Respectful
- Use welcoming and inclusive language
- Respect differing viewpoints
- Accept constructive criticism gracefully
- Focus on what's best for the community

### Be Collaborative
- Help others when you can
- Share knowledge
- Give credit where due
- Be patient with newcomers

### Be Professional
- Keep discussions on-topic
- Avoid spam and self-promotion
- Don't post sensitive information
- Report issues constructively

## Getting Help

- **Questions:** Open a discussion on GitHub
- **Bugs:** Open an issue with details
- **Security:** Email security concerns privately
- **General:** Check existing docs and issues first

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to GoHighLevel MCP Server!
