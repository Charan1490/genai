# MongoDB Atlas Setup Guide

## Overview
This guide will help you set up MongoDB Atlas (free tier) for the CareerAI Navigator project.

## Step-by-Step Setup

### 1. Create MongoDB Atlas Account
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Click "Start Free" 
3. Sign up with your email or Google account
4. Complete email verification if required

### 2. Create a New Cluster
1. After logging in, click "Create" to create a new deployment
2. Choose "M0 Sandbox" (FREE tier)
3. Select cloud provider and region:
   - **AWS**: Choose closest region to your location
   - **Google Cloud**: Alternative option
   - **Azure**: Also available
4. Give your cluster a name (e.g., "careerai-cluster")
5. Click "Create Deployment"

### 3. Configure Database Access
1. Go to "Database Access" in the left sidebar
2. Click "Add New Database User"
3. Choose "Password" authentication method
4. Create username and strong password
5. Set user privileges to "Read and write to any database"
6. Click "Add User"

**Important**: Save these credentials securely!

### 4. Configure Network Access
1. Go to "Network Access" in the left sidebar
2. Click "Add IP Address"
3. For development, you can:
   - Click "Add Current IP Address" 
   - OR add `0.0.0.0/0` (allows access from anywhere - NOT recommended for production)
4. Click "Confirm"

### 5. Get Connection String
1. Go to "Database" in the left sidebar
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Select "Node.js" as driver and version "4.1 or later"
5. Copy the connection string

It will look like:
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

### 6. Configure Your Application
1. Replace `<password>` with your database user password
2. Add database name after `.mongodb.net/`:
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/careerai?retryWrites=true&w=majority
   ```
3. Update your `.env` file:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/careerai?retryWrites=true&w=majority
   ```

## Free Tier Limitations
- **Storage**: 512 MB
- **RAM**: Shared
- **Connections**: 500 concurrent connections
- **Clusters**: 1 per project

## Testing Connection
After setup, you can test the connection by starting your backend server:

```bash
cd server
npm run dev
```

Look for the message: "✅ Connected to MongoDB Atlas"

## Troubleshooting

### Common Issues
1. **Connection timeout**: Check IP whitelist settings
2. **Authentication failed**: Verify username/password
3. **Database not found**: Ensure database name in connection string

### Security Best Practices
1. Use strong passwords for database users
2. Restrict IP access to known IPs in production
3. Create separate users for different environments
4. Regularly rotate passwords
5. Enable MongoDB Atlas monitoring

## Next Steps
Once connected:
1. Your application will automatically create collections as needed
2. Use MongoDB Compass (free GUI tool) to view your data
3. Set up database indexes for better performance as your app grows

## Additional Resources
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [MongoDB Compass Download](https://www.mongodb.com/products/compass)
- [MongoDB University (Free Courses)](https://university.mongodb.com/)