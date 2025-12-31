# GoHighLevel MCP Server

A comprehensive Model Context Protocol (MCP) server for GoHighLevel CRM integration. This server provides 40+ tools to interact with GoHighLevel's API, enabling AI assistants like Claude to manage contacts, calendars, conversations, pipelines, workflows, and more.

## Features

### Core Features (21 Official Tools)
- **Calendar Management**: Get events, appointment notes
- **Contact Management**: Create, read, update, delete contacts, manage tags, tasks
- **Conversation Management**: Search conversations, get messages, send messages
- **Location Management**: Get location details, custom fields
- **Opportunity Management**: Search opportunities, manage pipelines, update deals
- **Payment Management**: Get orders, list transactions

### Extended Features (19+ Additional Tools)
- **Pipeline Management**: Create, update, delete, list pipelines
- **Stage Management**: Create, update, delete pipeline stages
- **Workflow Automation**: Create, update, delete, list workflows
- **Custom Fields**: Create, update, delete, list custom fields
- **Email Templates**: Create, update, delete, list email templates
- **SMS Templates**: Create, update, delete, list SMS templates

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- GoHighLevel account with API access
- Private Integration Token (PIT) or Sub-account API Key
- Location ID from your GoHighLevel account

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/ghl-mcp-server.git
cd ghl-mcp-server
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Build the Project

```bash
npm run build
```

This will compile TypeScript files to JavaScript in the `dist/` directory.

## Configuration

### Step 1: Get Your GoHighLevel Credentials

#### Option A: Private Integration Token (Recommended)
1. Log in to your GoHighLevel account
2. Navigate to **Settings** → **Integrations** → **Private Integrations**
3. Create a new Private Integration or use an existing one
4. Copy the **Private Integration Token** (JWT format: xxx.yyy.zzz)
5. Note the scopes/permissions granted to this token

#### Option B: Sub-account API Key
1. Log in to your GoHighLevel sub-account
2. Navigate to **Settings** → **API Key**
3. Generate or copy your API Key

#### Get Your Location ID
1. In GoHighLevel, go to **Settings** → **Business Profile**
2. Copy your **Location ID** (usually starts with a long alphanumeric string)
3. Alternatively, you can find it in the URL when logged into your sub-account: `app.gohighlevel.com/location/{LOCATION_ID}/...`

### Step 2: Create Environment File

Create a `.env` file in the root directory:

```bash
# Copy from example
cp .env.example .env
```

Or create it manually:

```env
# GoHighLevel API Configuration
GHL_API_KEY=your_private_integration_token_or_api_key_here
GHL_LOCATION_ID=your_location_id_here
```

**Example:**
```env
GHL_API_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U
GHL_LOCATION_ID=ve9EPM428h8vShlRW1KT
```

### Step 3: Verify Configuration

```bash
npm run dev
```

If configured correctly, you should see:
```
GoHighLevel MCP Server running on stdio
```

If you see errors, check:
- Your API key format (JWT tokens have 3 parts separated by dots)
- Location ID is correct
- Network connectivity to GoHighLevel API

## Running the Server

### Development Mode

```bash
npm run dev
```

This will build and start the server with TypeScript compilation.

### Production Mode

```bash
npm start
```

Runs the pre-built server from `dist/index.js`.

### Build Only

```bash
npm run build
```

Compiles TypeScript to JavaScript without running.

## Testing the Server

### Method 1: Using MCP Inspector (Recommended)

The MCP Inspector is a graphical debugging tool for MCP servers:

```bash
npx @modelcontextprotocol/inspector node dist/index.js
```

**Alternative command:**
```bash
mcp-inspector node dist/index.js
```

This will:
1. Start the MCP server
2. Launch a web interface (usually at `http://localhost:5173`)
3. Show all available tools
4. Allow you to test each tool with custom inputs
5. Display real-time request/response data

**Using the Inspector:**
1. Open the web interface in your browser
2. Click on any tool from the list (e.g., `contacts_get_contacts`)
3. Fill in the required parameters
4. Click "Run Tool"
5. View the response from GoHighLevel API

### Method 2: Using Test Client

```bash
npm test
```

This runs the built-in test client that demonstrates basic functionality.

### Method 3: Manual Testing with Claude Desktop

Add to your Claude Desktop MCP settings:

**Location:**
- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

**Configuration:**
```json
{
  "mcpServers": {
    "gohighlevel": {
      "command": "node",
      "args": ["/absolute/path/to/ghl-mcp-server/dist/index.js"],
      "env": {
        "GHL_API_KEY": "your_token_here",
        "GHL_LOCATION_ID": "your_location_id_here"
      }
    }
  }
}
```

Restart Claude Desktop and test with prompts like:
- "Get all my GoHighLevel contacts"
- "Create a new contact named John Doe"
- "Show me my pipelines"

## Deployment

### Deploy to Vercel

#### Prerequisites
- Vercel account (free tier works)
- Vercel CLI installed: `npm install -g vercel`

#### Step 1: Prepare for Deployment

Create a `vercel.json` file in the root:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "dist/index.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "dist/index.js"
    }
  ],
  "env": {
    "GHL_API_KEY": "@ghl-api-key",
    "GHL_LOCATION_ID": "@ghl-location-id"
  }
}
```

#### Step 2: Build Locally

```bash
npm run build
```

#### Step 3: Deploy to Vercel

```bash
# Login to Vercel (first time only)
vercel login

# Deploy
vercel
```

Follow the prompts:
- Set up and deploy? **Y**
- Which scope? Select your account
- Link to existing project? **N**
- Project name? **ghl-mcp-server** (or your choice)
- Directory? **.**
- Override settings? **N**

#### Step 4: Set Environment Variables

After deployment, add secrets via Vercel Dashboard or CLI:

**Via CLI:**
```bash
# Add your Private Integration Token
vercel env add GHL_API_KEY

# Add your Location ID
vercel env add GHL_LOCATION_ID
```

When prompted, select **Production, Preview, and Development** environments.

**Via Dashboard:**
1. Go to [vercel.com](https://vercel.com)
2. Select your project
3. Go to **Settings** → **Environment Variables**
4. Add:
   - `GHL_API_KEY` = your token
   - `GHL_LOCATION_ID` = your location ID

#### Step 5: Redeploy with Variables

```bash
vercel --prod
```

Your MCP server is now live at: `https://your-project.vercel.app`

### Deploy to Other Platforms

#### Railway
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

Add environment variables in Railway dashboard.

#### Render
1. Connect your GitHub repository
2. Create new **Web Service**
3. Build command: `npm install && npm run build`
4. Start command: `npm start`
5. Add environment variables in dashboard

#### Heroku
```bash
# Login
heroku login

# Create app
heroku create ghl-mcp-server

# Set env vars
heroku config:set GHL_API_KEY=your_token
heroku config:set GHL_LOCATION_ID=your_location_id

# Deploy
git push heroku master
```

## Available Tools

### Calendars (2)
- `calendars_get_calendar_events` - Get calendar events
- `calendars_get_appointment_notes` - Get appointment notes

### Contacts (9)
- `contacts_create_contact` - Create new contact
- `contacts_get_contact` - Get contact by ID
- `contacts_get_contacts` - List all contacts
- `contacts_update_contact` - Update contact
- `contacts_upsert_contact` - Create or update contact
- `contacts_add_tags` - Add tags to contact
- `contacts_remove_tags` - Remove tags from contact
- `contacts_get_all_tasks` - Get contact tasks
- `contacts_delete_contact` - Delete contact

### Conversations (3)
- `conversations_search_conversation` - Search conversations
- `conversations_get_messages` - Get conversation messages
- `conversations_send_message` - Send message (SMS/Email/WhatsApp)

### Locations (2)
- `locations_get_location` - Get location details
- `locations_get_custom_fields` - Get custom field definitions

### Opportunities (4)
- `opportunities_search_opportunity` - Search opportunities
- `opportunities_get_pipelines` - Get all pipelines
- `opportunities_get_opportunity` - Get opportunity by ID
- `opportunities_update_opportunity` - Update opportunity

### Payments (2)
- `payments_get_order_by_id` - Get order details
- `payments_list_transactions` - List transactions

### Pipelines (4)
- `pipelines_create_pipeline` - Create new pipeline
- `pipelines_update_pipeline` - Update pipeline
- `pipelines_delete_pipeline` - Delete pipeline
- `pipelines_list_pipelines` - List all pipelines

### Stages (3)
- `stages_create_stage` - Create pipeline stage
- `stages_update_stage` - Update stage
- `stages_delete_stage` - Delete stage

### Workflows (4)
- `workflows_create_workflow` - Create workflow
- `workflows_update_workflow` - Update workflow
- `workflows_delete_workflow` - Delete workflow
- `workflows_list_workflows` - List workflows

### Custom Fields (4)
- `custom_fields_create` - Create custom field
- `custom_fields_update` - Update custom field
- `custom_fields_delete` - Delete custom field
- `custom_fields_list` - List custom fields

### Templates (8)
- `templates_create_email` - Create email template
- `templates_update_email` - Update email template
- `templates_delete_email` - Delete email template
- `templates_list_email` - List email templates
- `templates_create_sms` - Create SMS template
- `templates_update_sms` - Update SMS template
- `templates_delete_sms` - Delete SMS template
- `templates_list_sms` - List SMS templates

## Troubleshooting

### Error: "Invalid JWT token"
- Ensure your `GHL_API_KEY` is a valid Private Integration Token
- Check that the token has not expired
- Verify the token has proper scopes/permissions

### Error: "Location not found"
- Double-check your `GHL_LOCATION_ID`
- Ensure the location exists in your GoHighLevel account
- Verify you have access to this location

### Error: "Unauthorized"
- Verify your API key has the required permissions
- Check if your Private Integration has the necessary scopes enabled
- Try regenerating your API key

### Connection Issues
- Check your internet connection
- Verify GoHighLevel API is accessible: https://services.leadconnectorhq.com
- Check for any firewall or proxy issues

### MCP Inspector Not Loading
- Ensure port 5173 is not blocked
- Try a different browser
- Check Node.js version (requires v18+)

## API Documentation

For detailed GoHighLevel API documentation, visit:
- [GoHighLevel API Docs](https://highlevel.stoplight.io/docs/integrations/)
- [Private Integrations Guide](https://help.gohighlevel.com/support/solutions/articles/155000000794)

## Project Structure

```
ghl-mcp-server/
├── src/
│   ├── index.ts          # Main MCP server implementation
│   └── test-client.ts    # Test client
├── dist/                 # Compiled JavaScript (generated)
├── .env                  # Environment variables (create this)
├── .gitignore
├── package.json
├── tsconfig.json
├── vercel.json          # Vercel deployment config (create this)
└── README.md
```

## Security Best Practices

1. **Never commit `.env` file** - Add it to `.gitignore`
2. **Use environment variables** for all sensitive data
3. **Rotate API keys regularly**
4. **Limit token scopes** to only what's needed
5. **Use HTTPS** in production deployments
6. **Monitor API usage** in GoHighLevel dashboard

## Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues and questions:
- Open an issue on GitHub
- Check GoHighLevel community forums
- Review GoHighLevel API documentation

## Changelog

### Version 3.0.0
- Initial release with 40+ tools
- Support for Private Integration Tokens
- Support for Sub-account API Keys
- Comprehensive contact, calendar, and conversation management
- Extended pipeline, workflow, and template management
- Full MCP compliance

---

Made with ❤️ for the GoHighLevel community
