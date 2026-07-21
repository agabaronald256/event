# Deployment Guide - Evince Events Platform

## Overview
This guide covers deploying the Evince Events platform with automatic synchronization from your GitHub repository.

## Architecture
- **Frontend**: React app deployed on Vercel
- **Backend**: Node.js API deployed on Railway
- **Database**: MongoDB Atlas (already configured)
- **Auto-sync**: GitHub integration for both platforms

---

## Prerequisites

1. **GitHub Repository**
   - Push your code to GitHub
   - Ensure both frontend and backend folders are in the repo

2. **Accounts Needed**
   - GitHub account
   - Vercel account (free tier available)
   - Railway account (free tier available)
   - MongoDB Atlas (already set up)

---

## Step 1: Prepare for Deployment

### 1.1 Update Package.json Scripts

**Frontend (package.json):**
```json
{
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  }
}
```

**Backend (package.json):**
```json
{
  "scripts": {
    "start": "node dist/server.js",
    "dev": "nodemon src/server.ts",
    "build": "tsc",
    "postbuild": "copyfiles -u 1 src/**/*.html dist/"
  }
}
```

### 1.2 Environment Variables

**Frontend (.env.production):**
```
REACT_APP_API_URL=https://your-backend-url.railway.app/api
REACT_APP_FLUTTERWAVE_PUBLIC_KEY=your-flutterwave-public-key
```

**Backend (Railway Environment Variables):**
```
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://
JWT_SECRET=your-jwt-secret
JWT_EXPIRE=7d
FRONTEND_URL=https://your-frontend-url.vercel.app
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
FLUTTERWAVE_PUBLIC_KEY=your-flutterwave-public-key
FLUTTERWAVE_SECRET_KEY=your-flutterwave-secret-key
FLUTTERWAVE_ENCRYPTION_KEY=your-flutterwave-encryption-key
```

---

## Step 2: Deploy Backend (Railway)

### 2.1 Connect to Railway
1. Go to [railway.app](https://railway.app)
2. Sign up/login with GitHub
3. Click "New Project"
4. Select "Deploy from GitHub repo"
5. Choose your repository
6. Select the `backend` folder as root directory

### 2.2 Configure Railway
1. **Root Directory**: Set to `backend`
2. **Build Command**: `npm run build`
3. **Start Command**: `npm start`
4. **Environment Variables**: Add all backend env vars listed above

### 2.3 Auto-Deploy Setup
- Railway automatically deploys on every push to main branch
- Configure branch in Railway dashboard if needed
- Enable PR previews for testing

---

## Step 3: Deploy Frontend (Vercel)

### 3.1 Connect to Vercel
1. Go to [vercel.com](https://vercel.com)
2. Sign up/login with GitHub
3. Click "New Project"
4. Import your GitHub repository
5. Set root directory to `frontend`

### 3.2 Configure Vercel
1. **Framework Preset**: Create React App
2. **Root Directory**: `frontend`
3. **Build Command**: `npm run build`
4. **Output Directory**: `build`
5. **Install Command**: `npm install`

### 3.3 Environment Variables
Add these in Vercel dashboard:
```
REACT_APP_API_URL=https://your-railway-backend-url.railway.app/api
REACT_APP_FLUTTERWAVE_PUBLIC_KEY=your-flutterwave-public-key
```

### 3.4 Auto-Deploy Setup
- Vercel automatically deploys on every push to main branch
- Configure production branch in Vercel dashboard
- Enable preview deployments for PRs

---

## Step 4: Configure Auto-Sync

### 4.1 GitHub Webhooks (Automatic)
Both Vercel and Railway automatically set up webhooks when you connect your repo:
- **Push to main**: Triggers production deployment
- **Pull requests**: Creates preview deployments
- **Branch protection**: Optional but recommended

### 4.2 Deployment Workflow
```
Local Changes → Git Push → GitHub → Auto Deploy
                                ↓
                        Vercel (Frontend)
                        Railway (Backend)
```

---

## Step 5: Custom Domain (Optional)

### 5.1 Frontend Domain
1. In Vercel dashboard, go to your project
2. Click "Domains" tab
3. Add your custom domain (e.g., evinceevents.com)
4. Configure DNS records as instructed

### 5.2 Backend Domain
1. In Railway dashboard, go to your project
2. Click "Settings" → "Domains"
3. Add custom domain (e.g., api.evinceevents.com)
4. Configure DNS records

---

## Step 6: Database Setup

### 6.1 Create Initial Data
After deployment, run these commands to set up initial data:

```bash
# SSH into Railway container or run locally pointing to production DB
node create-test-users.js
```

### 6.2 MongoDB Atlas Security
1. Whitelist Railway's IP addresses
2. Or use `0.0.0.0/0` for development (not recommended for production)

---

## Alternative Deployment Options

### Option 2: Netlify + Heroku
- **Frontend**: Netlify (similar to Vercel)
- **Backend**: Heroku (has free tier limitations)

### Option 3: AWS (Advanced)
- **Frontend**: S3 + CloudFront
- **Backend**: EC2 or Lambda
- **Database**: RDS or keep MongoDB Atlas

### Option 4: DigitalOcean App Platform
- **Full-stack**: Deploy both frontend and backend
- **Database**: MongoDB Atlas or DigitalOcean Managed Database

---

## Monitoring & Maintenance

### 6.1 Monitoring Tools
- **Railway**: Built-in logs and metrics
- **Vercel**: Analytics and performance monitoring
- **MongoDB Atlas**: Database monitoring

### 6.2 Backup Strategy
- **Database**: MongoDB Atlas automatic backups
- **Code**: GitHub repository
- **Environment Variables**: Document separately

---

## Troubleshooting

### Common Issues:
1. **CORS Errors**: Update FRONTEND_URL in backend env
2. **Database Connection**: Check MongoDB Atlas IP whitelist
3. **Build Failures**: Check Node.js version compatibility
4. **Environment Variables**: Ensure all required vars are set

### Debug Commands:
```bash
# Check Railway logs
railway logs

# Check Vercel logs
vercel logs

# Test API endpoints
curl https://your-backend-url.railway.app/api/health
```

---

## Security Checklist

- [ ] Environment variables properly set
- [ ] MongoDB Atlas IP restrictions configured
- [ ] HTTPS enabled (automatic with Vercel/Railway)
- [ ] JWT secrets are secure
- [ ] API rate limiting enabled
- [ ] CORS properly configured

---

## Cost Estimation

### Free Tier Limits:
- **Vercel**: 100GB bandwidth, unlimited static sites
- **Railway**: $5/month after free trial, pay-per-use
- **MongoDB Atlas**: 512MB free tier

### Scaling Considerations:
- Monitor usage and upgrade plans as needed
- Consider CDN for static assets
- Database indexing for performance

---

## Next Steps After Deployment

1. **Test all functionality** in production
2. **Set up monitoring** and alerts
3. **Configure backup** procedures
4. **Document** deployment process
5. **Set up staging** environment for testing
6. **Configure CI/CD** pipelines if needed

---

## Support

For deployment issues:
- Railway: [railway.app/help](https://railway.app/help)
- Vercel: [vercel.com/support](https://vercel.com/support)
- MongoDB Atlas: [mongodb.com/support](https://mongodb.com/support)