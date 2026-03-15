# Troubleshooting Guide

## Common Issues and Solutions

### 1. "Page Not Found" Error

**Possible Causes:**
- Backend server is not running
- MongoDB is not running
- Frontend can't connect to backend API
- Authentication issues

**Solutions:**

#### Check Backend Server
```bash
cd tournament-backend
npm run dev
```
You should see:
```
Server running on port 5000
MongoDB Connected
```

#### Check MongoDB
Make sure MongoDB is running:
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

#### Check API Connection
Open browser developer tools (F12) and check the Network tab for failed API calls.

### 2. Authentication Issues

**If you can't login:**
1. Make sure you've run the setup script:
   ```bash
   cd tournament-backend
   npm run setup
   ```

2. Try the default admin credentials:
   - Email: `admin@tournament.com`
   - Password: `admin123`

### 3. CORS Errors

If you see CORS errors in the browser console:
1. Check that the backend `.env` file has:
   ```
   FRONTEND_URL=http://localhost:5173
   ```

2. Make sure both servers are running on the correct ports:
   - Backend: http://localhost:5000
   - Frontend: http://localhost:5173

### 4. Database Connection Issues

**Error: "MongoDB connection failed"**
1. Check if MongoDB is installed and running
2. Verify the connection string in `.env`:
   ```
   MONGO_URI=mongodb://127.0.0.1:27017/tournamentDB
   ```

### 5. Port Already in Use

If you get "port already in use" errors:
1. Kill the process using the port:
   ```bash
   # Windows
   netstat -ano | findstr :5000
   taskkill /PID <PID_NUMBER> /F
   
   # macOS/Linux
   lsof -ti:5000 | xargs kill -9
   ```

2. Or change the port in the `.env` file:
   ```
   PORT=5001
   ```

### 6. Frontend Build Issues

If you get module resolution errors:
1. Clear node_modules and reinstall:
   ```bash
   cd tournament-frontend
   rm -rf node_modules package-lock.json
   npm install
   ```

2. Check that all dependencies are installed:
   ```bash
   npm install
   ```

### 7. Environment Variables

Make sure you have a `.env` file in the `tournament-backend` directory:
```env
MONGO_URI=mongodb://127.0.0.1:27017/tournamentDB
JWT_SECRET=your_jwt_secret_here
PORT=5000
FRONTEND_URL=http://localhost:5173
```

## Step-by-Step Setup Verification

1. **Start MongoDB**
2. **Setup Backend:**
   ```bash
   cd tournament-backend
   npm install
   npm run setup
   npm run dev
   ```
3. **Start Frontend:**
   ```bash
   cd tournament-frontend
   npm install
   npm run dev
   ```
4. **Test the Application:**
   - Visit http://localhost:5173
   - Try logging in with admin credentials
   - Check that all pages load correctly

## Getting Help

If you're still experiencing issues:
1. Check the browser console for errors
2. Check the backend server logs
3. Verify all dependencies are installed
4. Make sure both servers are running

## Quick Test Commands

Test backend API:
```bash
curl http://localhost:5000/api/tournaments
```

Test frontend:
Visit http://localhost:5173 in your browser
