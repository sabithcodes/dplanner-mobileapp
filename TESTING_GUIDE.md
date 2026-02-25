# DSaver Testing Guide

## 🧪 Quick Start Testing

### Prerequisites Check
Before testing, ensure:
- [ ] Backend API is running on `http://localhost:3000`
- [ ] MySQL (XAMPP) is running on port 3307
- [ ] Android device/emulator is connected
- [ ] You have Node.js v22.20.0

---

## 🚀 Step-by-Step Testing

### 1. Start Backend API
```bash
cd /Users/mac/Projects/DSaver/DsaverAPI
npm run dev
```

**Expected Output:**
```
✅ MySQL Database connected successfully
🚀 DSaver API Server is running on port 3000
📝 Environment: development
🔗 API URL: http://localhost:3000
💚 Health check: http://localhost:3000/api/health
```

### 2. Test Backend Health
```bash
curl http://localhost:3000/api/health
```

**Expected Response:**
```json
{"status":"OK","message":"DSaver API is running","timestamp":"..."}
```

### 3. Start React Native Metro
Open a new terminal:
```bash
cd /Users/mac/Projects/DSaver/DSaver
npm start
```

### 4. Run Android App
Open another terminal:
```bash
cd /Users/mac/Projects/DSaver/DSaver
npm run android
```

---

## 📱 App Testing Scenarios

### Test 1: First Launch
**Expected:** Login screen appears with:
- DSaver logo
- Username/Email field
- Password field
- Login button
- "Create New Account" button
- Demo credentials info box

### Test 2: Login with Admin
**Steps:**
1. Enter username: `admin`
2. Enter password: `admin123`
3. Tap "Login"

**Expected:**
- Loading indicator appears
- Successfully logs in
- Navigates to Home screen
- Bottom tab bar visible

### Test 3: Logout and Auto-Login
**Steps:**
1. After logging in, close the app
2. Reopen the app

**Expected:**
- App automatically loads Home screen (token persisted)
- No need to login again

### Test 4: Invalid Login
**Steps:**
1. Logout (will implement in More screen)
2. Enter wrong credentials
3. Tap "Login"

**Expected:**
- Error alert: "Login Failed - Invalid username or password"
- Stay on login screen

### Test 5: User Registration
**Steps:**
1. On login screen, tap "Create New Account"
2. Fill in the form:
   - Username: `testuser`
   - Email: `test@example.com`
   - Mobile: `1234567890`
   - Password: `test123`
   - Confirm Password: `test123`
   - Select Currency: INR or AED
3. Tap "Create Account"

**Expected:**
- Loading indicator appears
- Successfully registers
- Auto-logs in
- Navigates to Home screen

### Test 6: Registration Validation
**Steps:**
1. Try registering with:
   - Short username (< 3 chars)
   - Invalid email
   - Short mobile number
   - Short password
   - Mismatched passwords

**Expected:**
- Appropriate error alerts for each case
- Form doesn't submit

---

## 🔍 Debug Checklist

### If Login Fails:

#### Check 1: Backend Running?
```bash
curl http://localhost:3000/api/health
```
If fails: Start backend with `npm run dev`

#### Check 2: Can Login via API Directly?
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

**Expected:** JSON with token and user data

#### Check 3: Network Configuration
- **Android Emulator**: API uses `10.0.2.2` ✅
- **Physical Device**: Update API_BASE_URL in `/src/services/api.ts`

For physical device, find your IP:
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

Update `/src/services/api.ts`:
```typescript
const API_BASE_URL = 'http://YOUR_IP:3000/api';
```

#### Check 4: Metro Bundler Logs
Look for errors in Metro terminal

#### Check 5: React Native Logs
```bash
npx react-native log-android
```

---

## 📊 Verification Points

### After Successful Login:

#### Check AsyncStorage
```javascript
// In React Native Debugger or Flipper
AsyncStorage.getItem('dsaver_auth_token')
AsyncStorage.getItem('dsaver_user')
```

**Expected:**
- Token: JWT string
- User: JSON object with user data

#### Check Navigation
- Bottom tab bar should be visible
- 5 tabs: Home, Budget, Expenses, Loans, More
- Can navigate between tabs

#### Check User State
- User info available in auth context
- Role correctly identified (admin/user)

---

## 🐛 Common Issues & Solutions

### Issue 1: "Network Error"
**Cause:** Backend not running or wrong URL
**Solution:**
1. Check backend is running
2. Verify API_BASE_URL in api.ts
3. For physical device, use computer's IP

### Issue 2: "Cannot find module 'axios'"
**Cause:** Package not installed
**Solution:**
```bash
cd /Users/mac/Projects/DSaver/DSaver
npm install axios
```

### Issue 3: TypeScript Errors
**Cause:** Missing type definitions
**Solution:** Already handled, should not occur

### Issue 4: Login Screen Not Showing
**Cause:** Auth state loading
**Check:** Loading indicator should show briefly

### Issue 5: "401 Unauthorized" After Login
**Cause:** Token not being sent
**Check:** api.ts interceptor configuration

---

## ✅ Success Criteria

Before moving to Phase 2, verify:

- [ ] Backend API responds to health check
- [ ] Login screen loads on app start
- [ ] Admin login works (`admin`/`admin123`)
- [ ] New user registration works
- [ ] Token persists across app restarts
- [ ] Auto-navigation after login
- [ ] Error messages display correctly
- [ ] Loading states work properly
- [ ] Currency selection works in registration
- [ ] No TypeScript errors
- [ ] No console errors
- [ ] Smooth navigation transitions

---

## 📝 Test Results Log

### Date: _____________________

| Test Case | Status | Notes |
|-----------|--------|-------|
| Backend Health Check | ⬜ Pass ⬜ Fail | |
| App First Launch | ⬜ Pass ⬜ Fail | |
| Admin Login | ⬜ Pass ⬜ Fail | |
| Invalid Login | ⬜ Pass ⬜ Fail | |
| User Registration | ⬜ Pass ⬜ Fail | |
| Form Validation | ⬜ Pass ⬜ Fail | |
| Token Persistence | ⬜ Pass ⬜ Fail | |
| Auto-Login | ⬜ Pass ⬜ Fail | |

**Overall Status:** ⬜ Ready for Phase 2 ⬜ Needs Fixes

**Issues Found:**
```
[List any issues here]
```

**Next Steps:**
```
[List what to do next]
```

---

## 🎯 Ready to Test!

1. Start backend: `cd DsaverAPI && npm run dev`
2. Start Metro: `cd DSaver && npm start`
3. Run Android: `npm run android`
4. Test login with `admin` / `admin123`
5. Verify you see the Home screen!

**Good luck with testing! 🚀**
