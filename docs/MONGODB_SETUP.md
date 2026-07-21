# MongoDB Setup Guide

## 🌟 **Option 1: MongoDB Atlas (Cloud - Recommended)**

### **Why MongoDB Atlas?**
- ✅ **Free Tier**: 512MB storage, perfect for development
- ✅ **No Installation**: Cloud-hosted, no local setup needed
- ✅ **Automatic Backups**: Built-in data protection
- ✅ **Global Deployment**: Deploy worldwide
- ✅ **Security**: Built-in security features

### **Setup Steps:**

1. **Create Account**
   - Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
   - Sign up for free account
   - Verify your email

2. **Create Cluster**
   - Click "Create a New Cluster"
   - Choose "Shared" (Free tier)
   - Select your preferred region (closest to you)
   - Click "Create Cluster" (takes 3-5 minutes)

3. **Setup Database Access**
   - Go to "Database Access" in left sidebar
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Create username/password (save these!)
   - Set privileges to "Read and write to any database"

4. **Setup Network Access**
   - Go to "Network Access" in left sidebar
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (for development)
   - Or add your specific IP address

5. **Get Connection String**
   - Go to "Clusters" and click "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password

### **Example Connection String:**
```
mongodb+srv://

---

## 🖥️ **Option 2: Local MongoDB Installation**

### **Windows Installation:**
1. Download MongoDB Community Server from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Run the installer (.msi file)
3. Choose "Complete" installation
4. Install MongoDB as a Service
5. Install MongoDB Compass (GUI tool)

### **Connection String for Local:**
```
mongodb://localhost:27017/evince-events
```

---

## 🐳 **Option 3: Docker (For Developers)**

### **Using Docker Compose:**
```yaml
version: '3.8'
services:
  mongodb:
    image: mongo:latest
    container_name: evince-mongodb
    restart: always
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password123
      MONGO_INITDB_DATABASE: evince-events
    volumes:
      - mongodb_data:/data/db

volumes:
  mongodb_data:
```

### **Start with Docker:**
```bash
docker-compose up -d
```

### **Connection String for Docker:**
```
mongodb://admin:password123@localhost:27017/evince-events?authSource=admin
```

---

## 🔧 **Environment Configuration**

Update your `backend/.env` file:

```env
# For MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/evince-events?retryWrites=true&w=majority

# For Local MongoDB
MONGODB_URI=mongodb://localhost:27017/evince-events

# For Docker
MONGODB_URI=mongodb://admin:password123@localhost:27017/evince-events?authSource=admin
```

---

## 📱 **MongoDB GUI Tools**

### **MongoDB Compass (Official)**
- Free GUI for MongoDB
- Visual query builder
- Real-time performance metrics
- Download: [MongoDB Compass](https://www.mongodb.com/products/compass)

### **Studio 3T (Advanced)**
- Professional MongoDB IDE
- SQL to MongoDB query conversion
- Free for non-commercial use
- Download: [Studio 3T](https://studio3t.com/)

---

## 🚀 **Quick Test**

After setup, test your connection:

```javascript
// Test file: test-db.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect('YOUR_MONGODB_URI');
    console.log('✅ MongoDB Connected Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ MongoDB Connection Failed:', error);
    process.exit(1);
  }
};

connectDB();
```

Run: `node test-db.js`