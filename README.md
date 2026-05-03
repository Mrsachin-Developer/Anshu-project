# 🎓 SmartAttend — Smart Attendance & Class Scheduler

A production-ready full-stack web app for automating student attendance tracking and class schedule management.

> **Frontend**: Create React App (NOT Next.js) — run with `npm start`  
> **Backend**: Node.js + Express + MongoDB

---

## 🚀 Quick Start

### 1. Clone & Setup Backend
```bash
cd backend
npm install
cp .env.example .env
# → Fill in your MongoDB URI, JWT secret, and Firebase Admin credentials
node server.js        # production
# OR
npx nodemon server.js # development
```

### 2. Setup Frontend
```bash
cd frontend
npm install
cp .env.example .env
# → Fill in your Firebase client credentials and API URL
npm start
```

App runs at: **http://localhost:3000**

---

## 📁 Project Structure

```
smartattend/
├── backend/
│   ├── config/
│   │   ├── db.js               # MongoDB connection
│   │   └── firebase.js         # Firebase Admin SDK
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── attendanceController.js
│   │   ├── classController.js
│   │   ├── departmentController.js
│   │   ├── reportController.js   # PDF + CSV export
│   │   ├── scheduleController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── auth.js             # JWT + Firebase dual-auth + RBAC
│   │   └── validate.js         # express-validator
│   ├── models/
│   │   ├── User.js
│   │   ├── Department.js
│   │   ├── Class.js
│   │   ├── Schedule.js
│   │   └── Attendance.js       # Unique index prevents duplicates
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── departments.js
│   │   ├── classes.js
│   │   ├── schedules.js
│   │   ├── attendance.js
│   │   └── reports.js
│   ├── utils/
│   │   ├── logger.js           # Winston rotating file logs
│   │   ├── alertService.js     # Attendance threshold alerts (cron)
│   │   └── apiResponse.js
│   ├── logs/                   # Auto-created at runtime
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/                   ← Create React App
    ├── public/
    │   └── index.html          ← Required by CRA
    └── src/
        ├── components/shared/
        │   ├── Layout.js       # Role-aware sidebar nav
        │   ├── StatCard.js     # Dashboard metric cards
        │   └── DataTable.js    # Searchable/sortable tables
        ├── contexts/
        │   └── AuthContext.js  # Global auth state
        ├── pages/
        │   ├── Login.js
        │   ├── Register.js
        │   ├── admin/Dashboard.js    # Admin full portal
        │   ├── faculty/Dashboard.js  # Faculty portal
        │   └── student/Dashboard.js  # Student portal
        ├── services/
        │   ├── api.js          # Axios + all API functions
        │   └── firebase.js     # Firebase client init
        ├── App.js              # Routes + providers
        ├── index.js            # CRA entry point
        └── index.css
```

---

## ⚙️ Environment Variables

### Backend `.env`
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/smartattend
JWT_SECRET=your_secret_32+_chars
JWT_EXPIRES_IN=7d
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@project.iam.gserviceaccount.com
CLIENT_URL=http://localhost:3000
ATTENDANCE_THRESHOLD=75
```

### Frontend `.env`
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_FIREBASE_API_KEY=...
REACT_APP_FIREBASE_AUTH_DOMAIN=project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=...
REACT_APP_FIREBASE_STORAGE_BUCKET=project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=...
REACT_APP_FIREBASE_APP_ID=...
REACT_APP_ATTENDANCE_THRESHOLD=75
```

---

## 🔌 Firebase Setup

### Admin SDK (Backend)
1. Firebase Console → Project Settings → Service Accounts
2. "Generate New Private Key" → download JSON
3. Copy `project_id`, `private_key`, `client_email` to backend `.env`

### Client SDK (Frontend)
1. Firebase Console → Project Settings → Your Apps → Web App
2. Copy the config object values to frontend `.env`
3. Enable **Email/Password** and **Google** in Authentication → Sign-in Method

---

## 🔌 API Endpoints

| Method | Route | Role | Description |
|--------|-------|------|-------------|
| POST | /api/auth/register | Public | Register |
| POST | /api/auth/login | Public | Login |
| POST | /api/auth/firebase | Public | Google OAuth |
| GET | /api/auth/me | All | Current user |
| GET | /api/users | Admin | List users |
| GET/PUT/DELETE | /api/users/:id | Admin/Self | Manage user |
| GET/POST | /api/departments | All/Admin | CRUD departments |
| GET/POST | /api/classes | All/Admin | CRUD classes |
| POST | /api/classes/:id/enroll | Admin | Enroll student |
| GET/POST | /api/schedules | All/Faculty | CRUD schedules |
| POST | /api/attendance/mark | Admin/Faculty | Bulk mark attendance |
| GET | /api/attendance/class/:id | All | Class attendance |
| GET | /api/attendance/student/:id/percentage | All | Student % per class |
| GET | /api/attendance/analytics | Admin/Faculty | Trend data |
| GET | /api/reports/csv | All | Download CSV |
| GET | /api/reports/pdf | All | Download PDF |

---

## 🗄️ MongoDB Schemas

**Key design decisions:**
- `Attendance` has compound unique index `(class, student, date)` → prevents duplicate entries at DB level
- `User.password` has `select: false` → never returned in API responses
- Soft deletes via `isActive: false` → no data loss
- Efficient indexes on all frequently-queried fields

---

## 🔒 Security Features

- **Helmet.js** — Secure HTTP headers
- **Rate limiting** — 100/15min global, 10/15min on auth routes
- **CORS** — Restricted to `CLIENT_URL`
- **Dual auth** — JWT (internal) + Firebase token (Google)
- **RBAC** — Every route guarded by role
- **bcrypt** — Password hashing with 12 salt rounds
- **express-validator** — Input validation on all routes
- **Soft deletes** — Data never permanently destroyed

---

## 🌐 Deployment

### Frontend → Vercel
```bash
# 1. Push to GitHub
# 2. Import repo at vercel.com
# 3. Set REACT_APP_* env vars in Vercel dashboard
# 4. Deploy — done!
```

### Backend → Render
```bash
# 1. Push to GitHub
# 2. New Web Service on render.com
# 3. Build Command: npm install
# 4. Start Command: node server.js
# 5. Add all env vars in Render dashboard
```

### MongoDB → Atlas
- Free M0 cluster at mongodb.com/cloud/atlas
- Whitelist `0.0.0.0/0` for Render (or use specific IPs)

---

## 🔮 Future Improvements

1. Real-time updates with Socket.IO
2. QR code attendance scanning
3. Face recognition via TensorFlow.js
4. Python/FastAPI analytics microservice (pandas charts)
5. Push notifications via Firebase Cloud Messaging
6. Mobile app with React Native
7. Bulk CSV import for students/schedules
8. Google Calendar integration
9. Parent portal (read-only access)
10. Docker + docker-compose for local dev
