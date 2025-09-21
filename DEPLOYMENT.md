# Netlify Deployment Guide for CareerAI Navigator

## Prerequisites
- GitHub repository with your code
- Netlify account (free tier available)
- Node.js 18+ for builds

## Deployment Steps

### 1. Frontend Deployment (Netlify)

#### Build Settings:
- **Build Command**: `cd client && npm install && npm run build`
- **Publish Directory**: `client/dist`
- **Node Version**: 18

#### Environment Variables:
Add these in Netlify dashboard under Site Settings > Environment Variables:
```
VITE_API_URL=https://your-backend-url.herokuapp.com
NODE_ENV=production
```

### 2. Backend Deployment Options

#### Option A: Heroku (Recommended)
1. Create Heroku app
2. Add MongoDB Atlas connection string
3. Deploy from GitHub
4. Update frontend API URL

#### Option B: Railway
1. Connect GitHub repository
2. Configure environment variables
3. Deploy backend service

#### Option C: Render
1. Create new web service
2. Connect GitHub repository
3. Set build and start commands

### 3. Database Setup
- Use MongoDB Atlas (free tier)
- Whitelist Heroku/Railway IP addresses
- Update connection string in backend environment

### 4. Post-Deployment
1. Test all API endpoints
2. Verify database connections
3. Check CORS settings
4. Test authentication flow

## Build Commands Reference

### Frontend (React + Vite)
```bash
cd client
npm install
npm run build
```

### Backend (Node.js + Express)
```bash
cd server
npm install
npm start
```

## Common Issues & Solutions

1. **Build Fails**: Check Node.js version compatibility
2. **API Calls Fail**: Verify CORS settings and API URLs
3. **Database Connection**: Check MongoDB Atlas network access
4. **Authentication Issues**: Verify JWT secrets and expiration

## Monitoring
- Use Netlify analytics for frontend
- Use Heroku logs for backend monitoring
- Set up error tracking (Sentry recommended)