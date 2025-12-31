# Deployment Guide

Complete guide for deploying your GoHighLevel MCP Server to various platforms.

## Table of Contents
- [Vercel (Recommended)](#vercel-deployment)
- [Railway](#railway-deployment)
- [Render](#render-deployment)
- [Heroku](#heroku-deployment)
- [Docker](#docker-deployment)
- [VPS/Custom Server](#vps-deployment)

---

## Vercel Deployment

Vercel is recommended for its simplicity and free tier.

### Prerequisites
- Vercel account (free): https://vercel.com
- Vercel CLI: `npm install -g vercel`

### Step 1: Prepare Project

The `vercel.json` is already configured. Verify it exists:

```bash
cat vercel.json
```

### Step 2: Build Locally

```bash
npm install
npm run build
```

### Step 3: Login to Vercel

```bash
vercel login
```

### Step 4: Deploy

```bash
vercel
```

Answer the prompts:
- **Set up and deploy?** Y
- **Which scope?** Your account
- **Link to existing project?** N
- **Project name?** ghl-mcp-server
- **Directory?** . (current directory)
- **Override settings?** N

### Step 5: Add Environment Variables

After initial deployment:

```bash
# Add API Key
vercel env add GHL_API_KEY
# Paste your Private Integration Token
# Select: Production, Preview, Development (all)

# Add Location ID
vercel env add GHL_LOCATION_ID
# Paste your Location ID
# Select: Production, Preview, Development (all)
```

### Step 6: Deploy to Production

```bash
vercel --prod
```

Your server is live at: `https://your-project.vercel.app`

### Verify Deployment

```bash
# Check deployment status
vercel ls

# View logs
vercel logs
```

---

## Railway Deployment

Railway offers simple deployment with database support.

### Step 1: Install Railway CLI

```bash
npm install -g @railway/cli
```

### Step 2: Login

```bash
railway login
```

### Step 3: Initialize Project

```bash
railway init
```

### Step 4: Add Environment Variables

```bash
railway variables set GHL_API_KEY="your_token_here"
railway variables set GHL_LOCATION_ID="your_location_id_here"
```

### Step 5: Deploy

```bash
railway up
```

Your app will be deployed automatically!

### View Deployment

```bash
# Open project dashboard
railway open

# View logs
railway logs
```

---

## Render Deployment

Render provides free tier with automatic SSL.

### Step 1: Push to GitHub

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### Step 2: Create Render Account

1. Go to https://render.com
2. Sign up with GitHub

### Step 3: Create New Web Service

1. Click **New +** → **Web Service**
2. Connect your GitHub repository
3. Configure:
   - **Name:** ghl-mcp-server
   - **Environment:** Node
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Instance Type:** Free

### Step 4: Add Environment Variables

In Render dashboard:
1. Go to **Environment** tab
2. Add variables:
   - `GHL_API_KEY` = your token
   - `GHL_LOCATION_ID` = your location ID

### Step 5: Deploy

Click **Create Web Service**

Your app deploys automatically on every git push!

---

## Heroku Deployment

Classic platform with easy scaling.

### Step 1: Install Heroku CLI

```bash
# macOS
brew tap heroku/brew && brew install heroku

# Windows
# Download from: https://devcenter.heroku.com/articles/heroku-cli
```

### Step 2: Login

```bash
heroku login
```

### Step 3: Create App

```bash
heroku create ghl-mcp-server
```

### Step 4: Add Buildpack

```bash
heroku buildpacks:set heroku/nodejs
```

### Step 5: Set Environment Variables

```bash
heroku config:set GHL_API_KEY="your_token_here"
heroku config:set GHL_LOCATION_ID="your_location_id_here"
```

### Step 6: Create Procfile

```bash
echo "web: npm start" > Procfile
```

### Step 7: Deploy

```bash
git add .
git commit -m "Deploy to Heroku"
git push heroku main
```

### View App

```bash
heroku open
heroku logs --tail
```

---

## Docker Deployment

For containerized deployments.

### Step 1: Create Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

### Step 2: Create .dockerignore

```
node_modules
dist
npm-debug.log
.env
.git
.gitignore
README.md
```

### Step 3: Build Image

```bash
docker build -t ghl-mcp-server .
```

### Step 4: Run Container

```bash
docker run -d \
  --name ghl-mcp \
  -p 3000:3000 \
  -e GHL_API_KEY="your_token_here" \
  -e GHL_LOCATION_ID="your_location_id_here" \
  ghl-mcp-server
```

### Step 5: Verify

```bash
docker ps
docker logs ghl-mcp
```

---

## VPS Deployment

For deployment on your own server (Ubuntu/Debian).

### Step 1: SSH into Server

```bash
ssh user@your-server-ip
```

### Step 2: Install Node.js

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Step 3: Install PM2

```bash
sudo npm install -g pm2
```

### Step 4: Clone Repository

```bash
git clone https://github.com/yourusername/ghl-mcp-server.git
cd ghl-mcp-server
```

### Step 5: Install & Build

```bash
npm install
npm run build
```

### Step 6: Configure Environment

```bash
nano .env
```

Add your credentials and save (Ctrl+X, Y, Enter).

### Step 7: Start with PM2

```bash
pm2 start dist/index.js --name ghl-mcp
pm2 save
pm2 startup
```

### Step 8: Setup Nginx (Optional)

```bash
sudo apt install nginx

# Create config
sudo nano /etc/nginx/sites-available/ghl-mcp
```

Add:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable and restart:
```bash
sudo ln -s /etc/nginx/sites-available/ghl-mcp /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## Post-Deployment Checklist

- [ ] Environment variables are set correctly
- [ ] Server is running and accessible
- [ ] Health check endpoint works (if implemented)
- [ ] Logs show no errors
- [ ] Test MCP tools via inspector
- [ ] SSL certificate configured (for production)
- [ ] Monitoring setup (optional)
- [ ] Backup strategy in place

## Monitoring & Logs

### Vercel
```bash
vercel logs
vercel logs --follow
```

### Railway
```bash
railway logs
```

### Render
View in dashboard under "Logs" tab

### Heroku
```bash
heroku logs --tail
```

### PM2
```bash
pm2 logs ghl-mcp
pm2 monit
```

## Troubleshooting

### Build Fails
- Check Node.js version (should be 18+)
- Verify `package.json` and `tsconfig.json` are present
- Run `npm install` locally to check for dependency issues

### Server Crashes
- Check environment variables are set
- View logs for error messages
- Verify API credentials are valid
- Check GoHighLevel API status

### Port Issues
- Make sure port 3000 (or your chosen port) is open
- Check firewall rules
- Verify no other service is using the port

---

## Security Best Practices

1. **Never commit `.env` file**
2. **Use environment variables** for all secrets
3. **Enable HTTPS** in production
4. **Rotate API keys** regularly
5. **Monitor API usage** for unusual activity
6. **Set up rate limiting** if exposing HTTP endpoints
7. **Keep dependencies updated**: `npm audit fix`

---

## Scaling Considerations

### Vertical Scaling
- Upgrade instance size on your platform
- Monitor memory/CPU usage

### Horizontal Scaling
- Deploy multiple instances behind load balancer
- Use Redis for shared session state (if needed)

### Caching
- Implement response caching for frequently accessed data
- Use CDN for static assets

---

Need help? Open an issue on GitHub!
