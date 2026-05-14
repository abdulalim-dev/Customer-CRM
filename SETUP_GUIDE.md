# CRM with Authentication - Setup & Running Instructions

## Prerequisites

### 1. Install MongoDB

**macOS (using Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community
```

**Start MongoDB:**
```bash
brew services start mongodb-community
# Or manually:
mongod
```

**Verify MongoDB is running:**
```bash
mongo
# You should see a MongoDB shell prompt
# Type: exit
```

**Alternative: Use MongoDB Atlas (Cloud)**
- Sign up at https://www.mongodb.com/cloud/atlas
- Create a free cluster
- Get connection string and update `.env` file with your MongoDB URI

---

## Project Structure

```
CData_reactjs/
├── src/                          # React frontend
│   ├── App.tsx                   # Main router (login/app)
│   ├── CRMApp.tsx                # CRM interface with API integration
│   ├── pages/
│   │   └── LoginPage.tsx          # Login form
│   ├── context/
│   │   └── AuthContext.tsx        # Auth state management
│   ├── components/
│   │   ├── ProtectedRoute.tsx     # Route protection
│   │   ├── CustomerForm.tsx       # Customer form modal
│   │   ├── CustomerList.tsx       # Customer list display
│   │   ├── Dashboard.tsx          # Stats dashboard
│   │   └── ExportImport.tsx       # CSV export/import
│   ├── api/
│   │   └── client.ts             # API client with interceptors
│   └── types.ts                  # TypeScript interfaces
├── server/                       # Node.js backend
│   ├── src/
│   │   ├── server.ts             # Express app entry
│   │   ├── config/
│   │   │   └── db.ts             # MongoDB connection
│   │   ├── models/
│   │   │   ├── Customer.ts       # Customer schema
│   │   │   └── Order.ts          # Order schema
│   │   ├── routes/
│   │   │   ├── auth.ts           # Auth endpoints
│   │   │   └── customers.ts      # CRUD endpoints
│   │   └── middleware/
│   │       └── auth.ts           # JWT verification
│   ├── package.json              # Backend dependencies
│   ├── tsconfig.json             # TypeScript config
│   └── .env                      # Environment variables
├── package.json                  # Frontend dependencies
└── vite.config.ts                # Vite config with API proxy
```

---

## Running the Application

### Step 1: Ensure MongoDB is Running

```bash
# Check if MongoDB is running (macOS)
brew services list | grep mongodb

# If not running, start it:
brew services start mongodb-community
```

---

### Step 2: Start the Backend Server

```bash
cd /Users/abdulalim/CData_reactjs/server
npm run dev
```

Expected output:
```
✅ MongoDB connected successfully
🚀 Server running on http://localhost:5000
📝 Admin credentials: admin/admin123
```

---

### Step 3: Start the Frontend Dev Server

**Open a NEW terminal tab/window** and run:

```bash
cd /Users/abdulalim/CData_reactjs
npm run dev
```

Expected output:
```
  VITE v8.0.12  ready in 483 ms

  ➜  Local:   http://localhost:5173/
```

---

## Testing the Application

### 1. Login
- Navigate to http://localhost:5173
- Enter credentials:
  - **Username:** `admin`
  - **Password:** `admin123`
- Click "Login"
- You should be redirected to the CRM dashboard

### 2. Add a Customer
1. Click "Add Customer" button
2. Fill in customer information (name, phone required)
3. Add at least one order (product required)
4. Click "Add Customer"
5. New customer should appear in the customer list

### 3. View Customer Details
- Click on any customer card to expand and view their orders
- Shows product, status, follow-up date, and notes

### 4. Edit/Delete Customer
- Click the edit (pencil) icon to update a customer
- Click the delete (trash) icon to remove a customer

### 5. Test Cross-Device Sync
- Open the app in a different browser/incognito window
- Login with same credentials
- Add a customer in one browser
- Refresh the other browser
- New customer should appear (since it's in MongoDB)

### 6. Export/Import CSV
- Go to "Import/Export" tab
- Click "Download Full CRM CSV" to export
- Modify the CSV and import it back

### 7. Logout
- Click "Logout" button (top right)
- You should be redirected to login page

---

## API Endpoints

### Authentication
- **POST** `/api/auth/login` — Login with credentials
  ```json
  {
    "username": "admin",
    "password": "admin123"
  }
  ```
  Response: `{ "token": "eyJ0eXA...", "user": { "username": "admin" } }`

### Customers (All require JWT token in `Authorization: Bearer <token>` header)
- **GET** `/api/customers` — Get all customers
- **POST** `/api/customers` — Create customer
- **GET** `/api/customers/:id` — Get single customer
- **PUT** `/api/customers/:id` — Update customer
- **DELETE** `/api/customers/:id` — Delete customer
- **POST** `/api/customers/batch/import` — Batch import

---

## Environment Variables

**Backend (.env file):**
```bash
# Database
MONGODB_URI=mongodb://localhost:27017/cdata-crm

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Server
PORT=5000
NODE_ENV=development

# Admin Credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

---

## Troubleshooting

### Backend won't start
**Issue:** `Error: connect ECONNREFUSED 127.0.0.1:27017`
**Solution:** MongoDB is not running. Start it with: `brew services start mongodb-community`

### Frontend shows "Connection error"
**Issue:** "Connection error. Make sure the backend server is running."
**Solution:** Backend server must be running on port 5000. Run `npm run dev` in the server folder.

### 404 errors on API calls
**Issue:** Vite proxy not working
**Solution:** Make sure both servers are running and `vite.config.ts` has the proxy configuration.

### Login always fails
**Issue:** Wrong credentials or backend not responding
**Solution:** 
- Check credentials in `.env` file (default: admin/admin123)
- Ensure backend server is running
- Check browser console for actual error

---

## Production Deployment

1. **Build frontend:**
   ```bash
   npm run build
   ```
   Output: `dist/` folder

2. **Build backend:**
   ```bash
   cd server
   npm run build
   ```
   Output: `dist/` folder

3. **Set environment variables** for production (use real MongoDB URI, strong JWT secret, etc.)

4. **Deploy backend** to hosting (Heroku, AWS, DigitalOcean, etc.)

5. **Deploy frontend** to static hosting (Netlify, Vercel, GitHub Pages, etc.)

6. **Update API URL** in frontend to point to production backend

---

## Key Features Implemented

✅ Admin login with JWT authentication  
✅ MongoDB database storage (persistent)  
✅ Customer CRUD operations via REST API  
✅ Multiple orders per customer  
✅ Cross-device/browser data sync  
✅ CSV export/import functionality  
✅ Dashboard with order statistics  
✅ Protected routes (requires login)  
✅ Session management (JWT tokens)  
✅ Error handling and validation  

---

## Support

For issues or questions, check:
1. Backend console output for errors
2. Browser console (F12) for frontend errors
3. MongoDB connection string is correct
4. Both servers are running on correct ports (5000 and 5173)
