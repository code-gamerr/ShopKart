# 🛒 ShopKart

[![CI](https://github.com/YOUR_USERNAME/shopkart/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR_USERNAME/shopkart/actions/workflows/ci.yml)

A production-ready, full-stack MERN e-commerce application with comprehensive security features, testing, and deployment configurations.

## ✨ Features

### Core Functionality
- **Authentication** – Register, login, logout, change password (JWT in HttpOnly cookie, bcrypt hashes)
- **Products** – Catalog with search, category filter, and price sorting
- **Wishlist** – Save products (MongoDB references with `populate()`)
- **Cart** – Manage quantities, stock validation, global state with React Context
- **Orders** – Complete checkout system with:
  - Server-side price validation (prevents client-side tampering)
  - Stock management (decrements on order)
  - Order tracking with status updates
  - Shipping address management

### Security Features
- ✅ **Admin Role-Based Access Control** – Protected admin routes
- ✅ **Rate Limiting** – Prevents brute force attacks (100 req/15min general, 5 req/15min for auth)
- ✅ **Helmet.js** – Security headers (XSS, clickjacking protection)
- ✅ **Input Validation** – Comprehensive server-side validation
- ✅ **NoSQL Injection Protection** – Mongoose sanitization
- ✅ **JWT Secret Validation** – Enforced on startup
- ✅ **CORS Configuration** – Restricted origins
- ✅ **Price Validation** – Server-side checkout prevents price manipulation

### Testing
- ✅ **Backend Tests** – Jest + Supertest (auth, products, cart, orders)
- ✅ **Frontend Tests** – Vitest + React Testing Library
- ✅ **CI/CD** – GitHub Actions with automated testing
- ✅ **Security Scanning** – Gitleaks for secret detection

### DevOps
- ✅ **Docker Support** – Multi-stage builds for frontend, production-ready images
- ✅ **Docker Compose** – Local development with MongoDB
- ✅ **Deployment Configs** – Render + MongoDB Atlas ready
- ✅ **Environment Management** – Proper .env handling

## 📸 Screenshots

<div align="center">
  <img src="docs/screenshots/home.png" alt="Home" width="400"/>
  <img src="docs/screenshots/products.png" alt="Products" width="400"/>
  <img src="docs/screenshots/cart.png" alt="Cart" width="400"/>
  <img src="docs/screenshots/product-details.png" alt="Product Details" width="400"/>
</div>

## 🛠️ Tech Stack

| Layer       | Technologies                                                                 |
|-------------|------------------------------------------------------------------------------|
| Frontend    | React 19, React Router 7, Axios, Tailwind CSS 4, Vite 8                     |
| Backend     | Node.js 20, Express 5, Mongoose 9, JWT, bcrypt                               |
| Database    | MongoDB 7                                                                    |
| Testing     | Jest, Supertest, Vitest, React Testing Library                               |
| Security    | Helmet, express-rate-limit, bcrypt, JWT                                      |
| DevOps      | Docker, Docker Compose, GitHub Actions, Gitleaks                             |
| Deployment  | Render, MongoDB Atlas                                                        |

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- MongoDB 7+ (or MongoDB Atlas account)
- npm or yarn

### 1. Clone and Install

```bash
git clone https://github.com/YOUR_USERNAME/shopkart.git
cd shopkart

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Environment Setup

#### Backend (.env)
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/shopkart
# Or use MongoDB Atlas:
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/shopkart

JWT_SECRET=your_very_long_random_secret_key_here_min_32_chars
CLIENT_URL=http://localhost:5173
```

#### Frontend (.env)
```bash
cd frontend
cp .env.example .env
```

The frontend `.env` can remain empty for local development (Vite proxy handles API calls).

### 3. Run the Application

#### Option A: Traditional (Development)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Optional - Seed Database:**
```bash
cd backend
npm run seed  # Adds 12 sample products
```

Visit: [http://localhost:5173](http://localhost:5173)

#### Option B: Docker Compose (Recommended)

```bash
# From project root
# 1. Create .env file from example
cp .env.example .env

# 2. Edit .env and set secure values:
# - MONGO_PASSWORD (create a strong password)
# - JWT_SECRET (long random string, min 32 chars)

# 3. Start all services
docker-compose up --build
```

Visit: [http://localhost:3000](http://localhost:3000)

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

**Coverage includes:**
- Authentication (register, login, logout, change password)
- Products (create, list, filter, search, sort)
- Cart (add, update quantity, remove, stock validation)
- Orders (create with price validation, ownership checks, admin routes)

### Frontend Tests
```bash
cd frontend
npm test
```

**Coverage includes:**
- Component rendering (Login, ProductCard)
- Form validation
- API integration
- Utility functions (formatPrice)

### Run All Tests (CI Simulation)
```bash
# Backend
cd backend && npm test && cd ..

# Frontend
cd frontend && npm test -- --run && cd ..
```

## 🔐 Security Checklist

- ✅ **Authentication**: JWT tokens in HttpOnly cookies, bcrypt password hashing
- ✅ **Authorization**: Admin role for product management, order ownership validation
- ✅ **Rate Limiting**: 100 req/15min general, 5 req/15min for auth endpoints
- ✅ **Input Validation**: Server-side validation for all inputs
- ✅ **NoSQL Injection**: Mongoose schema validation and sanitization
- ✅ **XSS Protection**: Helmet.js security headers
- ✅ **Price Tampering**: Server-side price validation from database
- ✅ **CORS**: Restricted to configured origins
- ✅ **Secrets Management**: Environment variables, never committed
- ✅ **Dependency Scanning**: npm audit in CI/CD
- ✅ **Secret Scanning**: Gitleaks in CI/CD

**Known Advisory**: Dev dependency vulnerabilities in Jest (glob, minimatch) are acceptable as they don't affect production.

## 📦 Production Deployment

See **[DEPLOY.md](DEPLOY.md)** for complete deployment guide covering:
- MongoDB Atlas setup
- Render deployment
- Environment variables
- SSL/HTTPS configuration
- Monitoring and scaling

### Quick Deploy to Render

1. Push to GitHub
2. Import repository to Render
3. Use `render.yaml` blueprint
4. Set `MONGO_URI` to MongoDB Atlas connection string
5. Deploy! 🚀

## 🏗️ Project Structure

```
shopkart/
├── backend/
│   ├── __tests__/           # Backend tests
│   ├── controllers/          # Route controllers
│   ├── middlewares/          # Auth, admin, etc.
│   ├── models/               # Mongoose models
│   ├── routes/               # API routes
│   ├── utils/                # Helper functions
│   ├── index.js              # Server entry point
│   ├── testApp.js            # Test server
│   ├── seed.js               # Database seeding
│   ├── Dockerfile            # Backend container
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── __tests__/       # Frontend tests
│   │   ├── components/      # React components
│   │   ├── context/         # React Context (Cart)
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── utils/           # Utility functions
│   │   ├── App.jsx          # App component
│   │   └── main.jsx         # Entry point
│   ├── Dockerfile           # Frontend container
│   ├── nginx.conf           # Nginx configuration
│   └── package.json
├── .github/
│   └── workflows/
│       └── ci.yml           # GitHub Actions CI/CD
├── docker-compose.yml       # Local Docker orchestration
├── render.yaml              # Render deployment config
├── .gitleaks.toml           # Secret scanning config
├── DEPLOY.md                # Deployment guide
└── README.md                # This file
```

## 📡 API Reference

### Authentication
| Method | Endpoint                      | Auth | Description                     |
|--------|-------------------------------|------|---------------------------------|
| POST   | `/customers/register`         | ❌   | Register a new customer         |
| POST   | `/customers/login`            | ❌   | Login (sets HttpOnly cookie)    |
| GET    | `/customers/me`               | ✅   | Get current customer            |
| POST   | `/customers/logout`           | ✅   | Logout (clears cookie)          |
| PATCH  | `/customers/change-password`  | ✅   | Change password                 |

### Products
| Method | Endpoint                      | Auth        | Description                     |
|--------|-------------------------------|-------------|---------------------------------|
| POST   | `/products`                   | ✅ Admin    | Create product                  |
| GET    | `/products?search=&category=&sort=` | ❌ | List/search/filter/sort         |
| GET    | `/products/:id`               | ❌          | Get single product              |

### Wishlist
| Method | Endpoint                      | Auth | Description                     |
|--------|-------------------------------|------|---------------------------------|
| GET    | `/wishlist`                   | ✅   | Get user's wishlist             |
| POST   | `/wishlist/:productId`        | ✅   | Add to wishlist                 |
| DELETE | `/wishlist/:productId`        | ✅   | Remove from wishlist            |
| PATCH  | `/wishlist/:productId/toggle` | ✅   | Toggle wishlist                 |

### Cart
| Method | Endpoint                      | Auth | Description                     |
|--------|-------------------------------|------|---------------------------------|
| GET    | `/cart`                       | ✅   | Get user's cart                 |
| POST   | `/cart/:productId`            | ✅   | Add to cart (increment qty)     |
| PATCH  | `/cart/:productId`            | ✅   | Update quantity                 |
| DELETE | `/cart/:productId`            | ✅   | Remove from cart                |

### Orders
| Method | Endpoint                      | Auth        | Description                     |
|--------|-------------------------------|-------------|---------------------------------|
| POST   | `/orders`                     | ✅          | Create order (checkout)         |
| GET    | `/orders`                     | ✅          | Get user's orders               |
| GET    | `/orders/:id`                 | ✅          | Get single order (owner/admin)  |
| GET    | `/orders/all`                 | ✅ Admin    | Get all orders (paginated)      |
| PATCH  | `/orders/:id/status`          | ✅ Admin    | Update order status             |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

**Before submitting:**
- Run `npm test` in both backend and frontend
- Ensure all tests pass
- Run `npm audit` and address critical vulnerabilities
- Update documentation if needed

## 📝 License

This project is licensed under the ISC License.

## 🙏 Acknowledgments

Built as a comprehensive MERN stack learning project with production-ready practices.

## 📞 Support

For deployment issues, see [DEPLOY.md](DEPLOY.md)

For bugs or feature requests, please open an issue on GitHub.

---

**Made with ❤️ using the MERN stack**
