# MCP Server Testing Guide

## Quick Test

### Method 1: Automated Test Script (Recommended)

```bash
npm run test
```

Yeh script automatically:
- Server ko connect karega
- Saare available tools list karega (total count dikhayega)
- Kuch basic tools test karega (location, pipelines)
- Errors handle karega gracefully

**Note:** Agar API key invalid hai to bhi test chalega, bas warning dikhayega.

### Method 2: Manual Testing with MCP Inspector

1. **MCP Inspector install karein:**
```bash
npm install -g @modelcontextprotocol/inspector
```

2. **Server ko inspector se run karein:**
```bash
mcp-inspector node dist/index.js
```

Yeh ek web UI kholega jahan aap:
- Tools list dekh sakte hain
- Individual tools call kar sakte hain
- Responses dekh sakte hain

### Method 3: Direct Tool Testing

Agar aap specific tool test karna chahte hain, to `test-client.ts` file ko modify karke specific tool call kar sakte hain.

Example - Contact create test:
```typescript
const result = await client.callTool({
  name: "contacts_create_contact",
  arguments: {
    firstName: "Test",
    lastName: "User",
    email: "test@example.com",
    phone: "+1234567890"
  }
});
```

## Testing Checklist

- [ ] Server starts without errors
- [ ] All tools are listed correctly
- [ ] Location tool works
- [ ] Contact tools work (create, get, update)
- [ ] Pipeline tools work
- [ ] Error handling works (invalid API calls)

## Common Issues

1. **Environment variables not loaded**: Make sure `.env` file exists with correct values
2. **API errors**: Check your API key and location ID are correct
3. **Connection issues**: Make sure server is running before testing

