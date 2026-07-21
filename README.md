# 🌍 Evince Events - Global Event Ticketing Platform

**Starting in Uganda • Expanding Globally**

A beautiful, modern event ticketing platform built with React, Node.js, and MongoDB. Designed with Eventbrite-style aesthetics and global scalability in mind.

![Platform Preview](https://via.placeholder.com/800x400/ea580c/ffffff?text=Evince+Events+Platform)

## ✨ Features

### 🎨 **Beautiful Design**
- **Eventbrite-inspired UI** - Clean, modern, and professional
- **Responsive Design** - Perfect on mobile, tablet, and desktop
- **Global Branding** - "Made in Uganda for the world"
- **Smooth Animations** - Engaging user interactions

### 🎫 **Complete Event Management**
- **Event Discovery** - Advanced search and filtering
- **Event Creation** - Comprehensive event builder for agencies
- **Ticket Management** - Multiple ticket types with QR codes
- **Real-time Updates** - Live ticket availability

### 💳 **Seamless Checkout**
- **Multi-step Checkout** - User-friendly purchase flow
- **Payment Integration** - Ready for Flutterwave, Stripe, Mobile Money
- **Order Management** - Complete order tracking
- **Email Confirmations** - Automated ticket delivery

### 👥 **Multi-role System**
- **Users** - Browse and purchase tickets
- **Agencies** - Create and manage events
- **Platform Owners** - Full platform administration

### 🔐 **Security & Authentication**
- **JWT Authentication** - Secure user sessions
- **Role-based Access** - Granular permissions
- **Agency Approval** - Quality control system
- **Email Verification** - Account security

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- MongoDB 5.0+
- Git

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd evince-events
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` with your configuration:
```env
MONGODB_URI=mongodb://localhost:27017/evince-events
JWT_SECRET=your-super-secret-jwt-key-here
SMTP_EMAIL=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

### 4. Initialize Database
```bash
cd ../backend
npm run setup
```

This creates:
- **Platform Owner**: admin@evinceevents.com (admin123)
- **Sample Agency**: agency@example.com (agency123)
- **Sample User**: user@example.com (user123)
- **Sample Events**: Ready-to-use demo events

### 5. Start Development Servers
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start
```

Visit `http://localhost:3000` to see your platform! 🎉

## 📱 Platform Overview

### **For Event Attendees**
- 🔍 **Discover Events** - Browse events with advanced filters
- 🎫 **Easy Booking** - Smooth checkout experience
- 📱 **Digital Tickets** - QR codes for easy entry
- 📧 **Email Confirmations** - Instant ticket delivery

### **For Event Organizers**
- 📝 **Create Events** - Comprehensive event builder
- 🎯 **Manage Tickets** - Multiple ticket types and pricing
- 📊 **Track Sales** - Real-time analytics
- 👥 **Attendee Management** - Complete attendee insights

### **For Platform Owners**
- 🏢 **Agency Approval** - Quality control system
- 📋 **Event Moderation** - Content oversight
- 📈 **Platform Analytics** - Business insights
- ⚙️ **System Management** - Full platform control

## 🌍 Global Expansion Ready

### **Current Market: Uganda**
- 🏦 **Mobile Money Integration** - MTN, Airtel Money
- 🌍 **Local Payment Methods** - Bank transfers, cash
- 📍 **Ugandan Locations** - All districts and regions
- 💱 **UGX Currency** - Ugandan Shillings

### **Global Expansion Features**
- 🌐 **Multi-currency Support** - Easy to add new currencies
- 🗣️ **Internationalization Ready** - Structure for multiple languages
- 💳 **Global Payments** - Stripe integration for worldwide payments
- 🌍 **Timezone Support** - Events in any timezone

## 🛠️ Technology Stack

### **Frontend**
- **React 18** - Modern UI library
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **React Query** - Efficient data fetching
- **React Hook Form** - Optimized forms

### **Backend**
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **Socket.io** - Real-time features

### **Additional Tools**
- **QR Code Generation** - Digital tickets
- **Email Service** - Automated notifications
- **File Upload** - Event images
- **Rate Limiting** - API protection

## 📊 API Endpoints

### **Authentication**
```
POST /api/auth/register    - User registration
POST /api/auth/login       - User login
GET  /api/auth/me          - Get current user
POST /api/auth/forgot      - Password reset
```

### **Events**
```
GET    /api/events         - List events
POST   /api/events         - Create event (Agency)
GET    /api/events/:id     - Get event details
PUT    /api/events/:id     - Update event (Agency)
DELETE /api/events/:id     - Delete event (Agency/Owner)
```

### **Checkout & Tickets**
```
POST /api/events/:id/purchase - Purchase tickets
GET  /api/orders/:id         - Get order details
GET  /api/user/tickets       - Get user tickets
PUT  /api/orders/:id/cancel  - Cancel order
```

### **Admin**
```
GET /api/users              - List users (Owner)
PUT /api/users/:id/approve  - Approve agency (Owner)
PUT /api/events/:id/approve - Approve event (Owner)
```

## 🎨 Design System

### **Colors**
- **Primary Orange**: `#ea580c` (Eventbrite-inspired)
- **Hover Orange**: `#c2410c`
- **Light Orange**: `#fed7aa`
- **Neutral Grays**: Various shades for backgrounds

### **Typography**
- **Font**: Nunito (Google Fonts)
- **Headings**: Bold, modern styling
- **Body**: Clean, readable text

### **Components**
- **Cards**: Rounded corners, subtle shadows
- **Buttons**: Modern, with hover effects
- **Forms**: Clean inputs with focus states
- **Navigation**: Minimal, professional

## 🔧 Configuration

### **Environment Variables**

#### **Required**
```env
MONGODB_URI=mongodb://localhost:27017/evince-events
JWT_SECRET=your-jwt-secret
SMTP_EMAIL=your-email@gmail.com
SMTP_PASSWORD=your-email-password
```

#### **Optional (Production)**
```env
# Payment Gateways
FLUTTERWAVE_PUBLIC_KEY=your-key
STRIPE_PUBLISHABLE_KEY=your-key

# File Storage
AWS_S3_BUCKET=your-bucket
CLOUDINARY_CLOUD_NAME=your-name

# Social Login
GOOGLE_CLIENT_ID=your-client-id
FACEBOOK_APP_ID=your-app-id
```

## 🚀 Deployment

### **Backend Deployment**
1. Build the project: `npm run build`
2. Set production environment variables
3. Deploy to your preferred platform (Heroku, DigitalOcean, AWS)

### **Frontend Deployment**
1. Build the project: `npm run build`
2. Deploy to Netlify, Vercel, or your preferred hosting

### **Database**
- Use MongoDB Atlas for production
- Set up proper indexes for performance
- Configure backups and monitoring

## 📈 Scaling for Global Growth

### **Phase 1: Uganda Market**
- ✅ Local payment methods (Mobile Money)
- ✅ Ugandan locations and districts
- ✅ UGX currency support
- ✅ Local event categories

### **Phase 2: East Africa**
- 🔄 Kenya, Tanzania, Rwanda expansion
- 🔄 Multi-currency support (KES, TZS, RWF)
- 🔄 Regional payment methods
- 🔄 Local language support

### **Phase 3: Global Expansion**
- 🔄 Worldwide event support
- 🔄 Multiple languages (i18n)
- 🔄 Global payment gateways
- 🔄 Timezone management

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### **Development Workflow**
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- 📧 **Email**: support@evinceevents.com
- 📱 **Phone**: +256 (0) 700 123 456
- 🌐 **Website**: https://evinceevents.com
- 💬 **Community**: Join our Discord server

## 🎯 Roadmap

### **Q1 2024**
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Enhanced payment options

### **Q2 2024**
- [ ] Event streaming integration
- [ ] Social media integration
- [ ] Advanced marketing tools
- [ ] API for third-party integrations

### **Q3 2024**
- [ ] AI-powered event recommendations
- [ ] Blockchain ticketing (NFT tickets)
- [ ] Advanced fraud detection
- [ ] Enterprise features

---

## 🌟 **Made with ♥ in Uganda for the World**

**Evince Events** - Your gateway to amazing experiences, starting in Uganda and expanding globally.

*Starting in Uganda • Expanding Globally* 🌍