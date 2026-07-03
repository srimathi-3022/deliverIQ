# 🔧 Quick Fix & Test Guide

## ✅ What Was Fixed

- FastAPI security imports corrected
- Frontend API client improved
- Login page error handling enhanced
- Better error messages

## 🚀 Test the System Now

### Step 1: Start Backend Only (First)

Open **Terminal 1** and run:
```bash
cd C:\Users\ASUS\Desktop\deliveryiq\backend
python -m uvicorn main:app --reload --port 8000 --host 0.0.0.0
```

**Wait for message:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete
```

### Step 2: Test Backend API Directly

Open browser: **http://localhost:8000/docs**

You should see Swagger UI with all endpoints.

Click on **POST /auth/login** and try:
```json
{
  "email": "admin@example.com",
  "password": "password"
}
```

Should return:
```json
{
  "access_token": "eyJ...",
  "token_type": "bearer",
  "user_id": 1,
  "role": "admin"
}
```

If you see this, **backend is working!** ✅

### Step 3: Start Frontend (Second)

Open **Terminal 2** and run:
```bash
cd C:\Users\ASUS\Desktop\deliveryiq\frontend
npm run dev
```

**Wait for message:**
```
VITE ready in X ms
Local: http://localhost:3000/
```

### Step 4: Test Frontend Login

1. Go to: **http://localhost:3000**
2. You should see login page
3. Open **Browser DevTools** (F12)
4. Go to **Console** tab
5. Try login with:
   - Email: `test@example.com`
   - Password: `password`

Watch the console for messages:
```
Logging in with: test@example.com
Login response: {...}
```

If you see the response, **frontend is working!** ✅

### Step 5: Check for Errors

**If login fails, console will show:**

```
Login error: {...details...}
```

Tell me what error message you see and I'll fix it!

---

## 📋 Test Accounts Available

```
Admin:    admin@example.com     / password
Agent:    agent@example.com     / password  
Customer: test@example.com      / password
```

All should work with these exact credentials.

---

## 🐛 If Still Not Working

1. **Check Backend Terminal** for errors
2. **Check Frontend Console** (F12) for errors
3. **Copy exact error message** and send to me

Most common issues:
- ❌ Port 8000 already in use → kill process or use port 8001
- ❌ Port 3000 already in use → kill process or use port 3001
- ❌ API URL wrong → check http://localhost:8000 is accessible

---

## ✅ What Should Work After Fix

1. Login with any test account ✅
2. Redirects to dashboard ✅
3. Navigation shows role-based menu ✅
4. Can view orders/deliveries ✅
5. Real-time WebSocket updates ✅

---

## 🎯 Next Steps

1. Start backend (`start.bat` opens 2 terminals automatically)
2. Login with test account
3. Follow the 10-minute test flow
4. Enjoy your system!

---

**Report any errors from the console and I'll fix them immediately!**
