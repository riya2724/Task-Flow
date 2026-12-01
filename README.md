# ✨ TaskFlow — Full-Stack Todo App

> A modern, emoji-rich productivity app built with **HTML/CSS/JS + MERN Stack + Java**

---

## 📁 Project Structure

```
taskflow/
├── index.html                    ← 🎨 Standalone frontend (open in browser!)
│
├── backend/                      ← ⚙️ Node.js + Express API
│   ├── server.js                 ← Entry point
│   ├── .env.example              ← Copy to .env and fill in values
│   ├── package.json
│   ├── models/
│   │   ├── User.model.js         ← MongoDB User schema
│   │   └── Task.model.js         ← MongoDB Task schema
│   ├── controllers/
│   │   ├── auth.controller.js    ← Login / Signup / JWT
│   │   ├── task.controller.js    ← CRUD + Stats + Reorder
│   │   └── user.controller.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── task.routes.js
│   │   └── user.routes.js
│   └── middleware/
│       ├── auth.middleware.js    ← JWT protect middleware
│       └── error.middleware.js   ← Global error handler
│
└── java/
    └── TaskValidator.java        ← ☕ Deadline validation & scheduling
```

---

## 🚀 Quick Start — Frontend Only

**Just open `index.html` in your browser!**

- Click **"Try Demo Account"** for instant access with sample tasks
- All data saved in localStorage — no backend needed to explore the UI

---

## 🔧 Backend Setup (Full MERN Stack)

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

### 3. MongoDB Connection

**Option A — Local MongoDB:**
```bash
# Install MongoDB: https://www.mongodb.com/try/download/community
# Start MongoDB:
mongod --dbpath /data/db

# In .env:
MONGODB_URI=mongodb://localhost:27017/taskflow
```

**Option B — MongoDB Atlas (Cloud, Free Tier):**
1. Go to https://cloud.mongodb.com
2. Create a free cluster
3. Click **Connect → Connect your application**
4. Copy the URI and paste into `.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/taskflow
```

### 4. Start the Server

```bash
# Development (auto-restart):
npm run dev

# Production:
npm start
```

Server runs at: `http://localhost:5000`

---

## 📡 API Reference

### Auth
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | `{name, email, password}` | Register |
| POST | `/api/auth/login` | `{email, password}` | Login → JWT |
| GET | `/api/auth/me` | — | Current user (🔒) |

### Tasks (all require `Authorization: Bearer <token>`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks (filter/sort/search) |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| PATCH | `/api/tasks/:id/toggle` | Toggle completed |
| PUT | `/api/tasks/reorder` | Drag-drop order |
| GET | `/api/tasks/stats` | Dashboard stats |

**GET /api/tasks query params:**
```
?filter=all|pending|completed|today|overdue
&category=Study|Work|Personal|Other
&priority=low|medium|high
&sort=created|due|priority|alpha
&search=keyword
&page=1&limit=50
```

---

## ☕ Java Module

### Compile & Run

```bash
cd java
javac TaskValidator.java

# Run demo:
java TaskValidator

# Validate a specific task:
java TaskValidator "2024-12-31" "HIGH"
# Output: {"status":"DUE_SOON","message":"...","daysRemaining":X,"urgencyScore":Y}
```

### Integrate with Node.js (optional)

```javascript
const { exec } = require('child_process');

function validateDeadline(dueDate, priority) {
  return new Promise((resolve, reject) => {
    exec(
      `java -cp ./java TaskValidator "${dueDate}" "${priority}"`,
      (err, stdout) => {
        if (err) return reject(err);
        try { resolve(JSON.parse(stdout.trim().split('\n').pop())); }
        catch { reject(new Error('Parse error')); }
      }
    );
  });
}
```

---

## 🎨 UI Features

| Feature | Description |
|---------|-------------|
| 🌙☀️ Dark/Light Mode | Toggle with button in sidebar |
| ✨ Glassmorphism | Frosted glass cards with gradient backgrounds |
| 🎯 Emoji Labels | Pick from 30 emoji for each task |
| 🔥 Priority Colors | Red/Amber/Green borders + badges |
| 📊 Dashboard | Live stats, bar charts, completion % |
| 🔀 Drag & Drop | Reorder tasks with native HTML5 DnD |
| 🔍 Search | Real-time search across title + description |
| 📱 Responsive | Sidebar collapses on mobile |
| ⌨️ Shortcuts | `Ctrl+N` = new task, `Esc` = close modal |
| 💾 LocalStorage | Offline backup, persists between sessions |

---

## 🔐 Connecting Frontend to Backend

In `index.html`, replace the `loginUser()` function's simulation with a real fetch:

```javascript
async function doLogin() {
  const res = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (res.ok) {
    localStorage.setItem('tf_token', data.token);
    loginUser(data.user);
  } else {
    showToast(data.message, 'error');
  }
}
```

Then load tasks from the API:
```javascript
async function loadTasksFromAPI() {
  const token = localStorage.getItem('tf_token');
  const res = await fetch('http://localhost:5000/api/tasks', {
    headers: { Authorization: `Bearer ${token}` }
  });
  const { tasks: data } = await res.json();
  tasks = data;
  renderAll();
}
```

---

## 📦 Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3 (Glassmorphism + animations), Vanilla JS |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose ODM |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| Bonus | Java 17+ (TaskValidator.java) |
| Fonts | Syne (display), DM Sans (body) |

---

## 🌟 Features Checklist

- [x] Add / Edit / Delete tasks
- [x] Mark complete with animation
- [x] Priority: Low 🟢 / Medium 🟡 / High 🔴
- [x] Categories: Study 📚 / Work 💼 / Personal 🏠 / Other
- [x] Due date picker with overdue detection
- [x] Search tasks in real-time
- [x] Filter: All / Pending / Completed / Today / Overdue
- [x] Sort: Newest / Due Date / Priority / A-Z
- [x] Drag & drop reordering
- [x] Emoji task labels
- [x] Progress bar (completion %)
- [x] Dashboard with bar charts + stats
- [x] Dark mode + Light mode toggle
- [x] JWT auth (login / signup)
- [x] MongoDB task storage (backend)
- [x] LocalStorage backup (frontend)
- [x] Overdue notification dot
- [x] Responsive mobile design
- [x] Java deadline validator
- [x] Keyboard shortcuts
- [x] Toast notifications

---

*Built with ❤️ — TaskFlow © 2025*
