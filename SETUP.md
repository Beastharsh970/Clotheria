# 🚀 Quick Start Guide

## MongoDB Setup

You MUST provide your MongoDB connection string before running the application.

### Option 1: MongoDB Atlas (Cloud - Recommended)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster
4. Click "Connect" and get your connection string
5. Replace `<password>` with your database password
6. Your connection string will look like:
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/clotheria?retryWrites=true&w=majority
   ```

### Option 2: Local MongoDB

If you have MongoDB installed locally:
```
mongodb://localhost:27017/clotheria
```

## Setup Instructions

### 1. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file in the backend folder:

```env
PORT=5000
MONGODB_URI=YOUR_MONGODB_CONNECTION_STRING_HERE
JWT_SECRET=clotheria_super_secret_jwt_key_min_32_characters_long
JWT_REFRESH_SECRET=clotheria_refresh_token_secret_key_also_32_chars
NODE_ENV=development
```

**⚠️ IMPORTANT: Replace `YOUR_MONGODB_CONNECTION_STRING_HERE` with your actual MongoDB connection string!**

Start the backend:
```bash
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The application will open at http://localhost:3000

## Default Test Accounts

After signing up, you can create:
- **Customer Account**: Browse and buy products
- **Vendor Account**: Sell products

## Testing the Application

1. Visit http://localhost:3000
2. Click "Sign Up" and create an account
3. As a vendor, go to "My Products" to add items
4. As a customer, browse products and add them to cart
5. Complete checkout with mock payment

## Troubleshooting

### MongoDB Connection Error

If you see "MongooseError: Can't connect to database":
- Check your connection string in `backend/.env`
- Ensure your IP is whitelisted in MongoDB Atlas
- Verify your database password is correct

### Port Already in Use

If port 5000 or 3000 is busy:
- Backend: Change PORT in `backend/.env`
- Frontend: The dev server will automatically use next available port

### Dependencies Not Found

```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install

# Frontend
cd frontend
rm -rf node_modules package-lock.json .next
npm install
```

## Features to Test

✅ User Authentication (Login/Signup)
✅ Product Browsing with Filters
✅ Shopping Cart Management
✅ Checkout Process
✅ Order History
✅ Vendor Product Management
✅ Dark/Light Theme Toggle
✅ Responsive Design

## API Testing

Use tools like Postman or Thunder Client to test API endpoints:

Base URL: `http://localhost:5000`

Example requests:
```bash
# Signup
POST /auth/signup
Body: {
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123",
  "role": "customer"
}

# Login
POST /auth/token
Body: {
  "username": "testuser",
  "password": "password123"
}

# Get Products
GET /products
```

## Next Steps

1. **Add Sample Products**: Login as a vendor and add clothing items
2. **Test Shopping Flow**: Add products to cart and checkout
3. **Customize**: Modify colors, add features, integrate real payment
4. **Deploy**: Deploy to Vercel (frontend) and Render/Railway (backend)

## Need Help?

Check the main README.md for detailed documentation and API references.
