# Setup Checklist - GoHighLevel MCP Server

Complete this checklist to get your MCP server ready for GitHub and testing.

## ✅ Pre-Push to GitHub

### 1. Review Your .env File (DO NOT COMMIT)
- [ ] Verify `.env` contains your actual credentials
- [ ] Confirm `.env` is listed in `.gitignore` (already done ✓)
- [ ] Double-check your token and location ID are correct

### 2. Test Locally Before Pushing
```bash
# Build the project
npm run build

# Test with MCP Inspector
npx @modelcontextprotocol/inspector node dist/index.js
```

- [ ] Server starts without errors
- [ ] MCP Inspector opens in browser
- [ ] Can see all 40+ tools listed
- [ ] Test at least 2-3 tools successfully

### 3. Update README with Your Info
Open `README.md` and update:
- [ ] Line 12: Replace `yourusername` with your GitHub username in clone URL
- [ ] Add your contact info in Support section (optional)
- [ ] Update any specific customizations you've made

### 4. Prepare for Git Push
```bash
# Check what will be committed
git status

# Add all files
git add .

# Commit
git commit -m "Initial commit: GoHighLevel MCP Server with 40+ tools"

# Push to GitHub
git push origin master
```

- [ ] Git status shows only intended files
- [ ] No `.env` file in commit
- [ ] All documentation files included

---

## ✅ After Pushing to GitHub

### 5. Add GitHub Repository Details

In GitHub web interface:
- [ ] Add repository description: "Model Context Protocol server for GoHighLevel CRM with 40+ tools"
- [ ] Add topics/tags: `gohighlevel`, `mcp`, `model-context-protocol`, `crm`, `api`, `typescript`, `claude`
- [ ] Add README badge (optional): ![Build Status](link)

### 6. Verify GitHub Repository
- [ ] README.md displays correctly
- [ ] All files present (check file count)
- [ ] `.env` is NOT visible (security check!)
- [ ] License shows correctly

---

## ✅ Adding Private Integration Token & Testing

### 7. Get GoHighLevel Credentials

**Get Private Integration Token:**
1. Login to GoHighLevel → https://app.gohighlevel.com
2. Go to: **Settings** → **Integrations** → **Private Integrations**
3. Click **Create Integration** (or use existing)
4. Set scopes/permissions needed:
   - ✓ Contacts (read, write)
   - ✓ Conversations (read, write)
   - ✓ Calendars (read)
   - ✓ Opportunities (read, write)
   - ✓ Workflows (read, write)
5. Copy the **Private Integration Token**
   - Format: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....` (very long)

**Get Location ID:**
1. In GoHighLevel: **Settings** → **Business Profile**
2. Copy your **Location ID**
   - OR look at URL: `app.gohighlevel.com/location/YOUR_LOCATION_ID/...`

- [ ] Have Private Integration Token copied
- [ ] Have Location ID copied
- [ ] Verified token permissions/scopes

### 8. Configure Your .env File

```bash
# Edit your .env file
nano .env
# or use your preferred editor
```

Add your credentials:
```env
GHL_API_KEY=paste_your_actual_token_here
GHL_LOCATION_ID=paste_your_actual_location_id_here
```

- [ ] `.env` file created
- [ ] Both values added
- [ ] No extra spaces or quotes
- [ ] File saved

### 9. Test Configuration

```bash
# Rebuild to ensure latest code
npm run build

# Test basic functionality
npm run dev
```

**Expected output:**
```
GoHighLevel MCP Server running on stdio
```

- [ ] No error messages
- [ ] Server starts successfully

---

## ✅ Testing with MCP Inspector

### 10. Launch MCP Inspector

```bash
npx @modelcontextprotocol/inspector node dist/index.js
```

**Or use the shorter command:**
```bash
mcp-inspector node dist/index.js
```

- [ ] Inspector launches
- [ ] Browser opens at `http://localhost:5173`
- [ ] All tools visible in left sidebar

### 11. Test Core Functions

**Test 1: List Contacts**
1. Click `contacts_get_contacts`
2. Set parameters:
   ```json
   {
     "limit": 5
   }
   ```
3. Click **Run Tool**
4. Expected: JSON response with your contacts

- [ ] Test passed
- [ ] See actual contact data

**Test 2: Get Pipelines**
1. Click `opportunities_get_pipelines`
2. Use your location ID
3. Click **Run Tool**
4. Expected: List of your pipelines

- [ ] Test passed
- [ ] See pipeline data

**Test 3: Get Location Info**
1. Click `locations_get_location`
2. Use your location ID
3. Click **Run Tool**
4. Expected: Your location details

- [ ] Test passed
- [ ] Verified location info

### 12. Test Create Operations (Optional but Recommended)

**Create Test Contact:**
1. Click `contacts_create_contact`
2. Parameters:
   ```json
   {
     "firstName": "Test",
     "lastName": "User",
     "email": "test@example.com",
     "phone": "+1234567890",
     "tags": ["test", "mcp-server"]
   }
   ```
3. Click **Run Tool**
4. Expected: Success message with contact ID

- [ ] Contact created successfully
- [ ] Visible in GoHighLevel dashboard

**Clean Up:**
- [ ] Delete test contact from GoHighLevel (optional)

---

## ✅ Vercel Deployment

### 13. Install Vercel CLI

```bash
npm install -g vercel
```

- [ ] Vercel CLI installed
- [ ] Can run `vercel --version`

### 14. Login to Vercel

```bash
vercel login
```

- [ ] Logged in successfully
- [ ] Account verified

### 15. Deploy to Vercel

```bash
# First deployment
vercel
```

Answer prompts:
- Set up and deploy? **Y**
- Scope? **Select your account**
- Link to existing project? **N**
- Project name? **ghl-mcp-server**
- Directory? **.** (current)
- Override settings? **N**

- [ ] Initial deployment successful
- [ ] Got deployment URL

### 16. Add Environment Variables to Vercel

```bash
# Add API Key
vercel env add GHL_API_KEY
# Paste your token when prompted
# Select: Production, Preview, Development (all 3)

# Add Location ID
vercel env add GHL_LOCATION_ID
# Paste your location ID
# Select: Production, Preview, Development (all 3)
```

- [ ] GHL_API_KEY added
- [ ] GHL_LOCATION_ID added
- [ ] All environments selected

### 17. Deploy to Production

```bash
vercel --prod
```

- [ ] Production deployment successful
- [ ] Got production URL: `https://your-project.vercel.app`

### 18. Verify Vercel Deployment

```bash
# Check deployment status
vercel ls

# View logs
vercel logs
```

- [ ] Deployment shows as "Ready"
- [ ] No errors in logs
- [ ] Can access the URL

---

## ✅ Integration with Claude Desktop (Optional)

### 19. Configure Claude Desktop

**Find config file:**
- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

**Add configuration:**
```json
{
  "mcpServers": {
    "gohighlevel": {
      "command": "node",
      "args": ["/absolute/path/to/ghl-mcp-server/dist/index.js"],
      "env": {
        "GHL_API_KEY": "your_actual_token_here",
        "GHL_LOCATION_ID": "your_actual_location_id_here"
      }
    }
  }
}
```

**Important:** Replace `/absolute/path/to/ghl-mcp-server` with your actual path!

- [ ] Config file located
- [ ] Configuration added
- [ ] Absolute path used
- [ ] Credentials added

### 20. Test with Claude Desktop

Restart Claude Desktop, then test with:
- "Show me my GoHighLevel contacts"
- "How many contacts do I have?"
- "What pipelines are in my GoHighLevel account?"
- "Create a test contact named Alex Johnson"

- [ ] Claude recognizes GoHighLevel tools
- [ ] Can execute commands
- [ ] Responses show actual data

---

## 🎉 Final Verification

### All Systems Go!
- [ ] Code pushed to GitHub
- [ ] Documentation complete
- [ ] Credentials configured
- [ ] Local testing passed
- [ ] MCP Inspector working
- [ ] Vercel deployment successful
- [ ] Claude Desktop integration working (if applicable)

### Next Steps

**You're ready to:**
1. ✅ Share your GitHub repository
2. ✅ Use with Claude Desktop
3. ✅ Test all 40+ tools
4. ✅ Build custom workflows
5. ✅ Contribute improvements

**Resources:**
- 📖 [README.md](./README.md) - Full documentation
- 🚀 [QUICKSTART.md](./QUICKSTART.md) - Quick setup guide
- 🌐 [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment options
- 🤝 [CONTRIBUTING.md](./CONTRIBUTING.md) - Contribution guidelines

---

## Troubleshooting

### Issue: "GHL_API_KEY not set"
**Solution:** Check `.env` file exists and has correct values

### Issue: "Invalid JWT token"
**Solution:** Verify token copied completely (it's very long!)

### Issue: MCP Inspector shows no tools
**Solution:** Rebuild project: `npm run build`

### Issue: Vercel deployment fails
**Solution:** Check build logs: `vercel logs`

---

**Need Help?** Check the documentation or open an issue on GitHub!

**Congratulations!** 🎉 Your GoHighLevel MCP Server is ready!
