# 📦 Installation Commands

## Step-by-Step Installation

### 1. Backend Installation

Open PowerShell/Terminal and navigate to backend folder:

```powershell
cd C:\Users\harsh\OneDrive\Desktop\clotheria\backend
npm install
```

### 2. Create Backend Environment File

Create a file named `.env` in the backend folder with:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string_here
JWT_SECRET=clotheria_super_secret_jwt_key_min_32_characters_long
JWT_REFRESH_SECRET=clotheria_refresh_token_secret_key_also_32_chars
NODE_ENV=development
```

**⚠️ IMPORTANT**: Replace `your_mongodb_connection_string_here` with your actual MongoDB connection string!

### 3. Start Backend Server

```powershell
cd C:\Users\harsh\OneDrive\Desktop\clotheria\backend
npm run dev
```

Keep this terminal open. You should see:
```
🚀 Server running on port 5000
📍 Environment: development
MongoDB Connected: cluster0.xxxxx.mongodb.net
```

### 4. Frontend Installation (New Terminal)

Open a NEW PowerShell/Terminal window:

```powershell
cd C:\Users\harsh\OneDrive\Desktop\clotheria\frontend
npm install
```

### 5. Start Frontend Server

```powershell
cd C:\Users\harsh\OneDrive\Desktop\clotheria\frontend
npm run dev
```

You should see:
```
▲ Next.js 14.x.x
- Local:        http://localhost:3000
✓ Ready in X.Xs
```

### 6. Open Application

Visit: **http://localhost:3000**

## Quick Commands Reference

### Backend
```powershell
# Navigate to backend
cd C:\Users\harsh\OneDrive\Desktop\clotheria\backend

# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start
```

### Frontend
```powershell
# Navigate to frontend
cd C:\Users\harsh\OneDrive\Desktop\clotheria\frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Verification Steps

1. ✅ Backend running on http://localhost:5000
2. ✅ Visit http://localhost:5000 in browser - should see: `{"message":"Clotheria API is running!","status":"healthy"}`
3. ✅ Frontend running on http://localhost:3000
4. ✅ Can see the homepage with "Clotheria" branding
5. ✅ Can click "Sign Up" and create an account

## Common Issues

### Issue: `npm` not recognized
**Solution**: Install Node.js from https://nodejs.org/

### Issue: MongoDB connection error
**Solution**: Check your `MONGODB_URI` in `backend/.env`

### Issue: Port already in use
**Solution**: 
- Backend: Change `PORT` in `backend/.env`
- Frontend: Stop other Next.js apps or use: `npm run dev -- -p 3001`

### Issue: Module not found errors
**Solution**: 
```powershell
cd frontend
rm -r node_modules
rm package-lock.json
npm install
```

## Testing the Application

1. **Create Vendor Account**:
   - Click "Sign Up"
   - Fill form and select "Vendor" role
   - Login

2. **Add Products** (Vendor):
   - You'll need to create product management pages
   - Or use API directly

3. **Create Customer Account**:
   - Sign up as "Customer"
   - Browse products
   - Add to cart
   - Checkout

4. **Test Features**:
   - ✅ Authentication (Login/Signup)
   - ✅ Browse products
   - ✅ Search and filter
   - ✅ Add to cart
   - ✅ Checkout
   - ✅ Dark mode toggle

## MongoDB Connection String Format

### MongoDB Atlas (Cloud):
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/clotheria?retryWrites=true&w=majority
```

### Local MongoDB:
```
mongodb://localhost:27017/clotheria
```

## Need More Help?

Check:
- `README.md` - Full documentation
- `SETUP.md` - Detailed setup guide
- Backend: http://localhost:5000 for API
- Frontend: http://localhost:3000 for app

## Success Checklist

- [ ] Node.js installed (v18+)
- [ ] MongoDB connection string ready
- [ ] Backend `.env` file created
- [ ] Backend dependencies installed (`npm install`)
- [ ] Backend server running (port 5000)
- [ ] Frontend dependencies installed
- [ ] Frontend server running (port 3000)
- [ ] Can access homepage
- [ ] Can create account
- [ ] Can browse products
