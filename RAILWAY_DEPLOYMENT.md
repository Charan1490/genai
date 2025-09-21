# Railway Deployment Guide for CareerAI Navigator Backend

## Quick Setup Steps for Railway

### 1. Deploy to Railway
1. Go to [railway.app](https://railway.app)
2. Sign in with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repository: `Charan1490/genai`
5. Railway will automatically detect Node.js

### 2. Configure Service Settings
1. **Root Directory**: Set to `server` (if option is available)
2. **Start Command**: `cd server && npm start` (use if custom command needed)
3. **Port**: Railway will automatically assign a port via `$PORT` environment variable

### 3. Environment Variables
Add these in Railway dashboard under Variables tab:

```bash
NODE_ENV=production
MONGODB_URI=mongodb+srv://USERCharan:Charan1490@myatlasclusteredu.pczh6t0.mongodb.net/careerai
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
CORS_ORIGIN=https://your-netlify-site.netlify.app
PORT=$PORT
```

### 4. Database Setup
1. **MongoDB Atlas Network Access**:
   - Go to MongoDB Atlas → Network Access
   - Add IP Address: `0.0.0.0/0` (Allow access from anywhere)
   - Or add Railway's specific IP ranges if they provide them

### 5. Deploy Settings
The following files help with deployment:
- `Procfile`: Defines the start command
- `railway.json`: Railway-specific configuration
- `.nvmrc`: Specifies Node.js version 20
- `server/package.json`: Contains proper start script

### 6. After Deployment
1. Copy your Railway app URL (e.g., `https://your-app.railway.app`)
2. Update Netlify environment variables:
   - `VITE_API_URL=https://your-app.railway.app/api`
3. Redeploy frontend on Netlify

## Troubleshooting Railway Issues

### Issue: "No start command found"
**Solutions**:
1. Ensure `server/package.json` has start script: `"start": "node server.js"`
2. Set custom start command in Railway: `cd server && npm start`
3. Use the Procfile: `web: cd server && npm start`

### Issue: "Module not found"
**Solutions**:
1. Ensure all dependencies are in `server/package.json`
2. Check build logs for missing packages
3. Verify Node.js version compatibility

### Issue: "Port binding failed"
**Solutions**:
1. Ensure server.js uses `process.env.PORT`
2. Add `PORT=$PORT` to environment variables
3. Check server configuration

### Issue: "Database connection failed"
**Solutions**:
1. Verify MongoDB Atlas connection string
2. Check network access settings in Atlas
3. Ensure database user has proper permissions

## Manual Deployment Commands (if needed)

If you need to deploy manually:

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway link
railway up
```

## Expected Railway Logs

Successful deployment should show:
```
✅ Build completed
✅ Starting application
✅ Server running on port $PORT
✅ Connected to MongoDB
✅ API endpoints available
```

Your backend will be available at: `https://your-app.railway.app`