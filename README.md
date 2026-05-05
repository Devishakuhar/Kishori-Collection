# 👗 Kishori Collection

A full-stack e-commerce website for a clothing shop built with React, Node.js, and MongoDB — with AI features.

## Tech Stack
- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Node.js + Express.js
- **Database**: MongoDB Atlas + Mongoose
- **Auth**: JWT + bcrypt
- **Images**: Cloudinary
- **Payment**: Razorpay (India) / Stripe
- **AI**: Claude API (Anthropic)

## Getting Started

### Step 1 — Clone & install
```bash
git clone <your-repo-url>
cd kishori-collection
npm run install-all
```

### Step 2 — Setup MongoDB Atlas
1. Go to https://cloud.mongodb.com
2. Create a free cluster
3. Click "Connect" → "Connect your application"
4. Copy the connection string

### Step 3 — Setup environment variables
```bash
cd server
cp .env.example .env
# Now open .env and fill in your values:
# - MONGODB_URI (from Step 2)
# - JWT_SECRET (any long random string)
# - CLOUDINARY_* (from cloudinary.com)
# - RAZORPAY_* or STRIPE_* (from payment dashboard)
# - ANTHROPIC_API_KEY (from console.anthropic.com)
```

### Step 4 — Run the project
```bash
# From root folder — runs both client and server
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- Health check: http://localhost:5000/api/health

## Project Structure
```
kishori-collection/
├── client/                   # React frontend
│   └── src/
│       ├── components/
│       │   ├── common/       # PrivateRoute, AdminRoute
│       │   ├── layout/       # Navbar, Footer
│       │   ├── product/      # ProductCard, ProductGrid
│       │   ├── cart/         # CartItem, CartSidebar
│       │   └── admin/        # Admin components
│       ├── pages/            # All page components
│       ├── context/          # AuthContext, CartContext
│       ├── hooks/            # Custom hooks
│       └── utils/            # api.js, helpers
│
└── server/                   # Node.js backend
    ├── config/               # db.js, cloudinary.js
    ├── controllers/          # Business logic
    ├── middleware/           # authMiddleware.js
    ├── models/               # Mongoose schemas
    ├── routes/               # Express routes
    └── utils/                # Helper functions
```
