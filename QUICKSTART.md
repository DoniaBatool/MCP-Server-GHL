# Quick Start Guide

Get your GoHighLevel MCP Server running in 5 minutes!

## Step-by-Step Setup

### 1. Install & Build (2 minutes)

```bash
# Clone the repository
git clone https://github.com/yourusername/ghl-mcp-server.git
cd ghl-mcp-server

# Install dependencies
npm install

# Build the project
npm run build
```

### 2. Get Your GoHighLevel Credentials (2 minutes)

#### Get Private Integration Token:
1. Login to GoHighLevel
2. Go to **Settings** → **Integrations** → **Private Integrations**
3. Click **Create Integration** or use existing one
4. Copy the **Private Integration Token**

#### Get Location ID:
1. In GoHighLevel, go to **Settings** → **Business Profile**
2. Copy your **Location ID**

   OR

   Look at your URL: `app.gohighlevel.com/location/YOUR_LOCATION_ID/dashboard`

### 3. Configure Environment (1 minute)

```bash
# Create .env file
cp .env.example .env
```

Edit `.env` and add your credentials:

```env
GHL_API_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your_actual_token_here
GHL_LOCATION_ID=ve9EPM428h8vShlRW1KT
```

### 4. Test It! (30 seconds)

```bash
# Run the MCP Inspector
npx @modelcontextprotocol/inspector node dist/index.js
```

Open browser at `http://localhost:5173` and test any tool!

## Common First Tests

### Test 1: Get All Contacts
1. In MCP Inspector, click `contacts_get_contacts`
2. Set `limit: 10`
3. Click **Run Tool**
4. You should see your GoHighLevel contacts!

### Test 2: Create a Contact
1. Click `contacts_create_contact`
2. Fill in:
   ```json
   {
     "firstName": "Test",
     "lastName": "User",
     "email": "test@example.com",
     "phone": "+1234567890"
   }
   ```
3. Click **Run Tool**
4. Contact created!

### Test 3: Get Pipelines
1. Click `opportunities_get_pipelines`
2. Use your `locationId`
3. Click **Run Tool**
4. See all your sales pipelines!

## Integrate with Claude Desktop

Add to your Claude config:

**macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`

**Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "gohighlevel": {
      "command": "node",
      "args": ["/full/path/to/ghl-mcp-server/dist/index.js"],
      "env": {
        "GHL_API_KEY": "your_token_here",
        "GHL_LOCATION_ID": "your_location_id_here"
      }
    }
  }
}
```

Restart Claude Desktop and ask:
- "Show me my GoHighLevel contacts"
- "Create a new contact for John Smith"
- "What pipelines do I have?"

## Troubleshooting

### "Error: GHL_API_KEY not set"
- Make sure `.env` file exists in project root
- Check that values are set correctly
- No spaces around `=` sign

### "Invalid JWT token"
- Copy the complete token (it's very long!)
- Make sure no extra spaces or newlines
- Verify token is from Private Integrations, not OAuth

### "Location not found"
- Double-check your Location ID
- Make sure you have access to this location
- Try copying it directly from the GoHighLevel URL

### MCP Inspector won't start
- Make sure port 5173 is free
- Check Node.js version: `node --version` (need v18+)
- Try: `npx @modelcontextprotocol/inspector@latest node dist/index.js`

## Next Steps

1. Read the full [README.md](./README.md) for all features
2. Check [API Documentation](https://highlevel.stoplight.io/docs/integrations/)
3. Deploy to Vercel (see README)
4. Integrate with your workflows

## Need Help?

- GitHub Issues: Report bugs or request features
- GoHighLevel Docs: https://highlevel.stoplight.io/docs/integrations/
- MCP Documentation: https://modelcontextprotocol.io/

---

Happy automating!
