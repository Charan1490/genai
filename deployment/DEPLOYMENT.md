# CareerAI Navigator - Deployment Guide

## Overview
This guide covers deploying the CareerAI Navigator platform using free hosting services:
- **Frontend**: Vercel (React app)
- **Backend**: Render (Node.js API)
- **Database**: MongoDB Atlas (Free Tier)

## Prerequisites
- GitHub account
- MongoDB Atlas account
- Vercel account
- Render account

## 1. Database Setup (MongoDB Atlas)

### Create MongoDB Atlas Cluster
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account or sign in
3. Create a new cluster (M0 Sandbox - Free)
4. Choose a cloud provider and region
5. Create cluster (takes 5-10 minutes)

### Configure Database Access
1. Go to Database Access
2. Add a new database user
3. Choose "Password" authentication
4. Create username and password
5. Set user privileges to "Atlas admin"

### Configure Network Access
1. Go to Network Access
2. Add IP Address
3. Choose "Allow access from anywhere" (0.0.0.0/0)
4. Confirm

### Get Connection String
1. Go to Clusters
2. Click "Connect"
3. Choose "Connect your application"
4. Copy the connection string
5. Replace `<password>` with your user password
6. Replace `<dbname>` with your database name (e.g., `careerai`)

## 2. Backend Deployment (Render)

### Prepare Backend for Production
1. Update `server/package.json` with start script:
```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

2. Create `server/.env.production`:
```env
NODE_ENV=production
PORT=3001
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secure_jwt_secret_key_here
CORS_ORIGIN=https://your-frontend-domain.vercel.app
OPENAI_API_KEY=your_openai_api_key
```

### Deploy to Render
1. Go to [Render](https://render.com)
2. Connect your GitHub account
3. Create a new Web Service
4. Connect your repository
5. Configure service:
   - **Name**: `careerai-api`
   - **Root Directory**: `server`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free

6. Add Environment Variables:
   - `NODE_ENV`: `production`
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: A secure random string
   - `CORS_ORIGIN`: Your Vercel frontend URL
   - `OPENAI_API_KEY`: Your OpenAI API key

7. Deploy the service

## 3. Frontend Deployment (Vercel)

### Prepare Frontend for Production
1. Update `client/.env.production`:
```env
VITE_API_URL=https://your-render-service.onrender.com/api
VITE_NODE_ENV=production
```

2. Update `client/package.json` build script:
```json
{
  "scripts": {
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

### Deploy to Vercel
1. Go to [Vercel](https://vercel.com)
2. Import your GitHub repository
3. Configure project:
   - **Framework Preset**: Vite
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

4. Add Environment Variables:
   - `VITE_API_URL`: Your Render backend URL
   - `VITE_NODE_ENV`: `production`

5. Deploy the project

## 4. Post-Deployment Configuration

### Update CORS Settings
1. Update your backend environment variable:
   - `CORS_ORIGIN`: Your actual Vercel domain

### Test the Deployment
1. Visit your Vercel frontend URL
2. Test user registration and login
3. Verify API connections
4. Check database connectivity

## 5. Custom Domain (Optional)

### For Frontend (Vercel)
1. Go to your Vercel project settings
2. Navigate to Domains
3. Add your custom domain
4. Follow DNS configuration instructions

### For Backend (Render)
1. Render free tier doesn't support custom domains
2. Consider upgrading to paid plan for custom domain

## 6. Monitoring and Maintenance

### Health Checks
- Backend health endpoint: `https://your-api-domain.onrender.com/api/health`
- Frontend should be accessible via your Vercel URL

### Free Tier Limitations
- **Render**: Service sleeps after 15 minutes of inactivity
- **Vercel**: 100GB bandwidth per month
- **MongoDB Atlas**: 512MB storage, 100 connections

### Performance Optimization
1. Enable gzip compression
2. Optimize images and assets
3. Implement caching strategies
4. Monitor API response times

## 7. Troubleshooting

### Common Issues
1. **CORS Errors**: Check CORS_ORIGIN environment variable
2. **Database Connection**: Verify MongoDB Atlas whitelist and connection string
3. **Build Failures**: Check Node.js version compatibility
4. **API Not Found**: Verify environment variable configuration

### Logs
- **Render**: View logs in service dashboard
- **Vercel**: Check deployment logs in project dashboard
- **MongoDB**: Monitor connection in Atlas dashboard

## 8. Security Considerations

### Environment Variables
- Never commit `.env` files to git
- Use strong JWT secrets
- Rotate API keys regularly

### Database Security
- Use strong database passwords
- Enable MongoDB Atlas authentication
- Regular security updates

### HTTPS
- Both Vercel and Render provide HTTPS by default
- Ensure all API calls use HTTPS

## 9. Scaling Considerations

### Free Tier Upgrades
- **Render**: $7/month for always-on service
- **Vercel**: $20/month for Pro features
- **MongoDB Atlas**: $9/month for M2 cluster

### Performance Monitoring
- Set up monitoring for API response times
- Monitor database performance
- Track user engagement metrics

## 10. Backup and Recovery

### Database Backups
- MongoDB Atlas provides automatic backups
- Set up additional backup strategies for production

### Code Backups
- Use Git for version control
- Multiple deployment branches (staging, production)
- Regular repository backups

---

## Quick Deployment Checklist

- [ ] MongoDB Atlas cluster created and configured
- [ ] Environment variables configured for all services
- [ ] Backend deployed to Render
- [ ] Frontend deployed to Vercel
- [ ] CORS configuration updated
- [ ] Health checks verified
- [ ] User authentication tested
- [ ] Database connectivity confirmed
- [ ] Performance monitoring set up

## Support

For deployment issues:
1. Check service logs first
2. Verify environment variables
3. Test API endpoints individually
4. Monitor database connections
5. Review CORS and security settings

---

**Note**: This is a free-tier deployment suitable for development and small-scale production. For high-traffic production applications, consider upgrading to paid tiers for better performance and reliability.