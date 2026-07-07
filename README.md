# 🇮🇳 Smart Bharat – AI-Powered Civic Companion

An intelligent civic platform that helps Indian citizens access government services, understand government schemes, report public issues, receive AI guidance, and track complaints through a Generative AI assistant.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Auth | JWT + bcrypt |
| AI | Google Gemini API |
| Charts | Recharts |

---

## 📁 Project Structure

```
Smart Bharat/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Business logic
│   │   ├── models/          # MongoDB schemas
│   │   ├── routes/          # API routes
│   │   ├── middleware/       # Auth, upload middleware
│   │   ├── utils/           # Seed data
│   │   └── server.js        # Entry point
│   ├── uploads/             # Uploaded images
│   ├── .env
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/      # Reusable components
    │   ├── context/         # React Context (Auth)
    │   ├── pages/           # All pages
    │   │   └── admin/       # Admin pages
    │   ├── utils/           # API, helpers
    │   └── App.jsx
    ├── index.html
    └── package.json
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Google Gemini API Key (optional, works without it)

### 1. Clone / Open the project

```bash
cd "Smart Bharat – AI-Powered Civic Companion"
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file (already created, just update values):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smart_bharat
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
GEMINI_API_KEY=your_gemini_api_key_here
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Seed the database with sample data:
```bash
npm run seed
```

Start the backend:
```bash
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 4. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@smartbharat.gov.in | Admin@123 |
| Citizen | citizen@example.com | Citizen@123 |

---

## 🤖 Gemini AI Setup

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Create a new API key
3. Add it to `backend/.env`:
   ```
   GEMINI_API_KEY=your_actual_api_key
   ```
4. Restart the backend

> **Note**: The app works without a Gemini API key using fallback responses.

---

## 📱 Features

### Citizen Features
- ✅ Register / Login / JWT Auth
- ✅ Dashboard with stats & quick actions
- ✅ AI Civic Assistant (Gemini powered)
- ✅ File complaints with image upload
- ✅ Track complaint status & timeline
- ✅ Government scheme browser
- ✅ AI scheme recommendations
- ✅ Document assistant
- ✅ Notifications
- ✅ Profile management
- ✅ Dark mode
- ✅ Multilingual support (8 languages)
- ✅ Voice input for AI chat

### Admin Features
- ✅ Admin dashboard with charts
- ✅ Manage all complaints (view, update, delete)
- ✅ Manage government schemes (CRUD)
- ✅ Manage users (view, activate/deactivate, delete)
- ✅ Manage announcements (CRUD)

---

## 🔌 API Endpoints

### Auth
```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/profile
PUT    /api/auth/profile
PUT    /api/auth/change-password
```

### Complaints
```
GET    /api/complaints
POST   /api/complaints
GET    /api/complaints/stats
GET    /api/complaints/:id
PUT    /api/complaints/:id
DELETE /api/complaints/:id
```

### Schemes
```
GET    /api/schemes
GET    /api/schemes/:id
POST   /api/schemes          (admin)
PUT    /api/schemes/:id      (admin)
DELETE /api/schemes/:id      (admin)
```

### AI
```
POST   /api/ai/chat
POST   /api/ai/recommend
POST   /api/ai/documents
POST   /api/ai/summarize
```

### Admin
```
GET    /api/admin/dashboard
GET    /api/admin/users
PUT    /api/admin/users/:id/toggle
DELETE /api/admin/users/:id
```

### Announcements
```
GET    /api/announcements
POST   /api/announcements    (admin)
PUT    /api/announcements/:id (admin)
DELETE /api/announcements/:id (admin)
```

### Notifications
```
GET    /api/notifications
PUT    /api/notifications/mark-read
DELETE /api/notifications/:id
```

---

## 🛡️ Security Features

- JWT authentication with expiry
- bcrypt password hashing (12 rounds)
- Helmet.js security headers
- CORS protection
- Rate limiting (200 req/15min, 20 AI req/min)
- Role-based access control
- Input validation
- Protected routes

---

## 🌐 Supported Languages

English, Hindi (हिंदी), Tamil (தமிழ்), Telugu (తెలుగు), Kannada (ಕನ್ನಡ), Malayalam (മലയാളം), Bengali (বাংলা), Marathi (मराठी)

---

## 📊 Database Collections

- **Users** - Citizen and admin accounts
- **Complaints** - Civic complaints with timeline
- **Schemes** - Government schemes database
- **Announcements** - Platform announcements
- **Notifications** - User notifications

---

## 🏗️ Production Deployment

### Backend (Railway/Render/Heroku)
1. Set environment variables
2. Use MongoDB Atlas for database
3. `npm start`

### Frontend (Vercel/Netlify)
1. Update `VITE_API_URL` if needed
2. `npm run build`
3. Deploy `dist/` folder

---

## 📞 Support

- Helpline: 1800-11-0001
- Email: support@smartbharat.gov.in
- Portal: https://smartbharat.gov.in
