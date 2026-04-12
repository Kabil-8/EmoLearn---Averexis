# 🧠 EmoLearn — Smart Emotion-Based Learning Platform

A full-stack, production-ready web application that detects student emotions in real-time using webcam input and dynamically adapts learning content to maximize engagement.

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser (React)                       │
│  Login → Dashboard → Emotion Lab → Learning → History       │
└─────────────────────┬───────────────────────────────────────┘
                       │ REST + Socket.io
┌─────────────────────▼───────────────────────────────────────┐
│               Node.js + Express (Port 5000)                  │
│  /api/auth  /api/emotion  /api/learning  /api/admin          │
│  JWT Auth · Rate Limiting · Validation · Error Handling      │
└──────────┬──────────────────────────────────┬───────────────┘
           │ Mongoose                          │ Axios
┌──────────▼──────────┐           ┌──────────▼───────────────┐
│   MongoDB Atlas /   │           │  Python FastAPI (8000)    │
│   Local MongoDB     │           │  OpenCV Face Detection    │
│   Users             │           │  CNN Emotion Model        │
│   EmotionLogs       │           │  DeepFace / Keras / Mock  │
│   LearningSessions  │           └──────────────────────────┘
└─────────────────────┘
```

---

## 📁 Project Structure

```
emotion-learning-platform/
├── backend/
│   ├── config/
│   │   ├── database.js       # MongoDB connection
│   │   ├── logger.js         # Winston logger
│   │   └── socket.js         # Socket.io setup + events
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── emotionController.js
│   │   ├── learningController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT protect + authorize
│   │   ├── errorMiddleware.js      # Global error handler
│   │   └── validationMiddleware.js # express-validator rules
│   ├── models/
│   │   ├── User.js
│   │   ├── EmotionLog.js
│   │   └── LearningSession.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── emotionRoutes.js
│   │   ├── learningRoutes.js
│   │   └── adminRoutes.js
│   ├── scripts/
│   │   └── seed.js           # Demo data seeder
│   ├── services/
│   │   └── adaptiveEngine.js  # Emotion → content adaptation
│   ├── app.js
│   ├── server.js
│   ├── Dockerfile
│   └── package.json
│
├── frontend/
│   └── src/
│       ├── api/
│       │   └── index.ts          # Axios client + API functions
│       ├── components/
│       │   └── common/
│       │       ├── AppLayout.tsx # Sidebar + nav
│       │       └── EmotionBadge.tsx
│       ├── context/
│       │   ├── AuthContext.tsx   # Auth state + JWT
│       │   └── SocketContext.tsx # Socket.io real-time
│       ├── hooks/
│       │   └── useEmotionDetection.ts  # Webcam + detection hook
│       ├── pages/
│       │   ├── LoginPage.tsx
│       │   ├── RegisterPage.tsx
│       │   ├── DashboardPage.tsx
│       │   ├── EmotionPage.tsx   # Webcam + live detection
│       │   ├── LearningPage.tsx  # Adaptive sessions
│       │   ├── HistoryPage.tsx   # Charts + logs
│       │   ├── ProfilePage.tsx
│       │   └── AdminDashboard.tsx
│       ├── routes/
│       │   ├── ProtectedRoute.tsx
│       │   └── AdminRoute.tsx
│       ├── utils/
│       │   └── emotions.ts       # Emotion configs + helpers
│       ├── App.tsx
│       ├── main.tsx
│       └── index.css
│
├── ml-service/
│   ├── model/
│   │   └── emotion_model.py  # CNN wrapper (DeepFace/Keras/Mock)
│   ├── utils/
│   │   └── image_utils.py    # OpenCV face detection + preprocessing
│   ├── main.py               # FastAPI app
│   ├── requirements.txt
│   └── Dockerfile
│
├── docker-compose.yml
└── README.md
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 20+
- Python 3.11+
- MongoDB (local or Atlas URI)
- npm or yarn

---

### Step 1: Clone & Set Up Environment Variables

```bash
git clone <repo-url>
cd emotion-learning-platform
```

**Backend** — copy and fill in:
```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/emotion_learning
JWT_SECRET=your_super_secret_jwt_key_change_in_production_min_32_chars
JWT_EXPIRE=7d
ML_SERVICE_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

**ML Service** — copy:
```bash
cp ml-service/.env.example ml-service/.env
```

---

### Step 2: Start the ML Service (Python/FastAPI)

```bash
cd ml-service

# Create virtual environment
python -m venv venv
source venv/bin/activate       # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the service
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

The ML service will start at **http://localhost:8000**

> **Note:** Without TensorFlow/DeepFace installed, the service automatically falls back to a **mock predictor** that simulates emotion detection. This is perfect for development and demos.
>
> To use real emotion detection:
> ```bash
> pip install deepface tensorflow
> ```

Verify the ML service is running:
```bash
curl http://localhost:8000/health
# → {"status":"healthy","model_loaded":true}
```

---

### Step 3: Start the Backend (Node.js/Express)

```bash
cd backend

# Install dependencies
npm install

# Seed the database with demo data (optional but recommended)
node scripts/seed.js

# Start in development mode (with hot reload)
npm run dev
```

The backend API will be available at **http://localhost:5000**

Verify:
```bash
curl http://localhost:5000/api/health
# → {"success":true,"message":"API is running"}
```

---

### Step 4: Start the Frontend (React/Vite)

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 🐳 Docker Compose (Full Stack in One Command)

```bash
# From the root directory
docker-compose up --build
```

This starts all four services:
- Frontend → http://localhost:5173
- Backend  → http://localhost:5000
- ML       → http://localhost:8000
- MongoDB  → localhost:27017

---

## 🔑 Demo Credentials

After running the seed script (`node backend/scripts/seed.js`):

| Role    | Email               | Password     |
|---------|---------------------|--------------|
| Student | student@demo.com    | password123  |
| Admin   | admin@demo.com      | password123  |

---

## 📡 REST API Reference

### Auth
| Method | Endpoint            | Access  | Description        |
|--------|---------------------|---------|--------------------|
| POST   | /api/auth/register  | Public  | Register new user  |
| POST   | /api/auth/login     | Public  | Login + get JWT    |
| GET    | /api/auth/me        | Private | Get current user   |
| PUT    | /api/auth/password  | Private | Change password    |

### Emotion
| Method | Endpoint               | Access  | Description              |
|--------|------------------------|---------|--------------------------|
| POST   | /api/emotion/detect    | Private | Detect emotion from image|
| GET    | /api/emotion/history   | Private | Get emotion log          |
| GET    | /api/emotion/stats     | Private | Get emotion stats/charts |

### Learning
| Method | Endpoint                       | Access  | Description         |
|--------|--------------------------------|---------|---------------------|
| POST   | /api/learning/sessions         | Private | Start new session   |
| GET    | /api/learning/sessions/active  | Private | Get active session  |
| GET    | /api/learning/sessions         | Private | Session history     |
| PUT    | /api/learning/sessions/:id/end | Private | End session         |
| GET    | /api/learning/stats            | Private | Learning statistics |

### Admin
| Method | Endpoint                           | Admin | Description         |
|--------|------------------------------------|-------|---------------------|
| GET    | /api/admin/users                   | ✓     | List all users      |
| PATCH  | /api/admin/users/:id/toggle-active | ✓     | Enable/disable user |
| GET    | /api/admin/analytics               | ✓     | Platform analytics  |
| GET    | /api/admin/live-emotions           | ✓     | Recent detections   |

### ML Service
| Method | Endpoint   | Description                        |
|--------|------------|------------------------------------|
| POST   | /predict   | Detect emotion from base64 image   |
| GET    | /health    | Service health check               |
| GET    | /emotions  | List supported emotions            |

---

## ⚡ Socket.io Events

### Client → Server (via connection auth)
- Connect with `{ auth: { token: "<JWT>" } }`

### Server → Client
| Event           | Payload                                          | Description              |
|-----------------|--------------------------------------------------|--------------------------|
| `emotion:update`| `{ emotion, confidence, probabilities, logId }`  | New detection result     |
| `content:adapt` | `{ action, content, emotion, message }`          | Content adaptation fired |
| `emotion:live`  | `{ userId, emotion, timestamp }` (admin only)    | Live platform feed       |

---

## 🧠 Adaptive Engine Logic

| Detected Emotion | Action               | Content Change          |
|------------------|----------------------|-------------------------|
| 😊 Happy         | `continue`           | Keep current content    |
| 🎯 Focused       | `increase_difficulty`| Harder challenges       |
| 🤔 Confused      | `simplify`           | Step-by-step breakdown  |
| 😑 Bored         | `interactive_content`| Games / quizzes         |
| 😔 Sad           | `decrease_difficulty`| Lighter content         |
| 😤 Angry         | `decrease_difficulty`| Break suggestion        |
| 😐 Neutral       | `none`               | No change               |

---

## 🔧 Environment Variables

### Backend (`backend/.env`)
| Variable              | Required | Description                     |
|-----------------------|----------|---------------------------------|
| `PORT`                | Yes      | Server port (default: 5000)     |
| `NODE_ENV`            | Yes      | `development` or `production`   |
| `MONGODB_URI`         | Yes      | MongoDB connection string       |
| `JWT_SECRET`          | Yes      | Min 32 chars, keep secret       |
| `JWT_EXPIRE`          | No       | Token expiry (default: 7d)      |
| `ML_SERVICE_URL`      | Yes      | FastAPI ML service URL          |
| `FRONTEND_URL`        | Yes      | CORS origin for frontend        |
| `RATE_LIMIT_WINDOW_MS`| No       | Rate limit window (ms)          |
| `RATE_LIMIT_MAX`      | No       | Max requests per window         |

### ML Service (`ml-service/.env`)
| Variable    | Description                    |
|-------------|--------------------------------|
| `HOST`      | Bind address (default: 0.0.0.0)|
| `PORT`      | Port (default: 8000)           |
| `WORKERS`   | Uvicorn worker processes       |

---

## 🏭 Production Deployment Checklist

- [ ] Change `JWT_SECRET` to a long random string (≥ 64 chars)
- [ ] Use MongoDB Atlas for managed database
- [ ] Set `NODE_ENV=production`
- [ ] Set `FRONTEND_URL` to your actual domain
- [ ] Enable HTTPS (use a reverse proxy like Nginx + Certbot)
- [ ] Set up log rotation for `backend/logs/`
- [ ] Consider Redis for session caching at scale
- [ ] Install TensorFlow + DeepFace in ML service for real inference
- [ ] Set resource limits in docker-compose for ML service

---

## 📸 Feature Overview

### 🎭 Emotion Lab
- Webcam stream with OpenCV face detection overlay
- Auto-detection every 5 seconds (configurable)
- Real-time probability bars for all 8 emotions
- Live adaptation log showing content changes

### 📊 Dashboard
- Emotion radar chart (7-day distribution)
- Session history with engagement scores
- Quick stats: sessions, learning time, avg engagement

### 📈 History
- Area chart of daily emotion timelines
- Pie chart of emotion distribution
- Filterable log table with confidence scores

### 🛡 Admin Panel
- Platform-wide analytics
- User management (enable/disable accounts)
- Live emotion feed (last 5 minutes, all users)
- Top subjects by session count

---

## 🧰 Tech Stack Summary

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18 + TypeScript + Vite        |
| Styling    | Tailwind CSS + Custom design system |
| Charts     | Recharts                            |
| Real-time  | Socket.io                           |
| Backend    | Node.js + Express                   |
| Auth       | JWT (jsonwebtoken + bcryptjs)       |
| Database   | MongoDB + Mongoose                  |
| ML Service | FastAPI + OpenCV + DeepFace/Keras   |
| Logging    | Winston                             |
| Containers | Docker + Docker Compose             |

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit: `git commit -m 'feat: add your feature'`
4. Push and open a PR

---

## 📄 License

MIT — free for personal and commercial use.
