# Clotheria - Clothing E-Commerce Platform

A full-stack MERN (MongoDB, Express, React, Node.js) e-commerce platform for clothing and fashion products.

## 🚀 Features

### Customer Features
- 🛍️ **Product Browsing**: Advanced filtering, search, and category navigation
- 🛒 **Shopping Cart**: Real-time cart management with size and color selection
- 💳 **Secure Checkout**: PayPal payment integration
- 📦 **Order Tracking**: Detailed order history and status updates
- 👤 **User Profiles**: Complete profile management
- 🌓 **Dark Mode**: Beautiful light and dark themes

### Vendor Features
- 📊 **Vendor Dashboard**: Manage your products
- ➕ **Product Management**: Add, edit, and remove products
- 📈 **Inventory Control**: Stock management
- 🎨 **Product Customization**: Multiple sizes, colors, and images

### Technical Features
- ⚡ **Next.js 14**: Server-side rendering and optimal performance
- 🎨 **Tailwind CSS**: Modern, responsive design
- 🔐 **JWT Authentication**: Secure user authentication
- 🗄️ **MongoDB**: Scalable database
- 📱 **Responsive Design**: Works on all devices

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn package manager

## 🛠️ Installation

### 1. Clone the repository

\`\`\`bash
cd clotheria
\`\`\`

### 2. Backend Setup

\`\`\`bash
cd backend
npm install
\`\`\`

Create a `.env` file in the backend directory:

\`\`\`env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key_here
JWT_REFRESH_SECRET=your_refresh_token_secret_here
NODE_ENV=development
\`\`\`

**Replace `your_mongodb_connection_string` with your actual MongoDB connection string!**

### 3. Frontend Setup

\`\`\`bash
cd ../frontend
npm install
\`\`\`

The frontend is already configured to connect to `http://localhost:5000`.

## 🚀 Running the Application

### Start Backend Server

\`\`\`bash
cd backend
npm run dev
\`\`\`

The backend will run on `http://localhost:5000`

### Start Frontend Development Server

Open a new terminal:

\`\`\`bash
cd frontend
npm run dev
\`\`\`

The frontend will run on `http://localhost:3000`

## 📂 Project Structure

\`\`\`
clotheria/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── CartItem.js
│   │   ├── Order.js
│   │   └── OrderItem.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── cart.js
│   │   └── orders.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── app/
    │   ├── auth/
    │   ├── products/
    │   ├── cart/
    │   ├── profile/
    │   ├── vendor/
    │   ├── layout.tsx
    │   └── page.tsx
    ├── components/
    │   ├── ui/
    │   └── navbar.tsx
    ├── contexts/
    │   ├── auth-context.tsx
    │   └── cart-context.tsx
    └── package.json
\`\`\`

## 🔌 API Endpoints

### Authentication
- `POST /auth/signup` - Create new account
- `POST /auth/token` - User login
- `GET /auth/me` - Get current user
- `PUT /auth/profile` - Update profile
- `PUT /auth/password` - Change password

### Products
- `GET /products` - List products with filters
- `GET /products/:id` - Get product details
- `POST /products` - Create product (vendor)
- `PUT /products/:id` - Update product (vendor)
- `DELETE /products/:id` - Delete product (vendor)

### Cart
- `GET /cart` - Get user's cart
- `POST /cart/items` - Add item to cart
- `PUT /cart/items/:id` - Update cart item
- `DELETE /cart/items/:id` - Remove from cart

### Orders
- `POST /orders/checkout` - Create order
- `GET /orders` - List user orders
- `GET /orders/:id` - Get order details
- `PUT /orders/:id/cancel` - Cancel order

## 👥 User Roles

1. **Customer**: Browse and purchase products
2. **Vendor**: Sell products and manage inventory
3. **Admin**: Full system access (can be extended)

## 🎨 Product Categories

- Men
- Women
- Kids
- Accessories
- Footwear
- Sportswear
- Formal
- Casual
- Winter
- Summer

## 🔒 Environment Variables

### Backend (.env)
\`\`\`env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/clotheria
JWT_SECRET=your_secret_key_min_32_chars
JWT_REFRESH_SECRET=your_refresh_secret_key
NODE_ENV=development
\`\`\`

### Frontend (.env.local)
\`\`\`env
NEXT_PUBLIC_API_URL=http://localhost:5000
\`\`\`

## 📝 Notes

- Make sure MongoDB is running before starting the backend
- The first user to signup can be set as an admin manually in the database
- Product images can be hosted on services like Cloudinary or stored as URLs
- The application uses mock payment for demonstration (can integrate real payment gateways)

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check your connection string in `.env`
- Verify network access if using MongoDB Atlas

### Port Already in Use
- Change the PORT in backend `.env`
- Update NEXT_PUBLIC_API_URL in frontend `.env.local`

### Build Errors
- Delete `node_modules` and reinstall: `npm install`
- Clear Next.js cache: `rm -rf .next`

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## ✨ Acknowledgments

- Built with Next.js, React, Express, and MongoDB
- UI components from shadcn/ui
- Icons from Lucide React
