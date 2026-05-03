# Team Task Manager 🚀

A full-stack **Team Task Manager** built with **Node.js + Express + MongoDB** (backend) and **React + Vite + Tailwind CSS + Framer Motion** (frontend). Features JWT auth, role-based access control (Admin / Member), and a stunning glassmorphism SaaS UI.

---

## 📁 Folder Structure

```
TaskManager/
├── backend/
│   ├── config/         # MongoDB connection
│   ├── controllers/    # authController, projectController, taskController
│   ├── middleware/     # JWT protect, role authorize
│   ├── models/         # User, Project, Task (Mongoose)
│   ├── routes/         # auth, projects, tasks
│   ├── .env            # Environment variables (not committed)
│   ├── .env.example    # Template for env vars
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/ # Layout (sidebar + nav)
    │   ├── context/    # AuthContext (JWT + user state)
    │   ├── pages/      # Login, Register, Dashboard, Projects, ProjectDetail
    │   ├── services/   # api.js (Axios calls)
    │   ├── App.jsx
    │   ├── index.css   # Tailwind + glassmorphism custom CSS
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## ⚙️ Tech Stack

| Layer     | Technology                                |
|-----------|-------------------------------------------|
| Backend   | Node.js, Express.js, MongoDB, Mongoose    |
| Auth      | JWT, bcryptjs                             |
| Validation| express-validator                         |
| Frontend  | React 19, Vite, Tailwind CSS v4           |
| Animation | Framer Motion                             |
| Icons     | react-icons                               |
| HTTP      | Axios                                     |
| Toasts    | react-hot-toast                           |

---

## 🏃 Running Locally

### 1. Clone & setup backend

```bash
cd backend
# Create .env from example
copy .env.example .env
# Edit .env with your MongoDB URI and JWT secret

npm install
npm run dev        # Starts on http://localhost:5000
```

### 2. Setup frontend

```bash
cd frontend
npm install
npm run dev        # Starts on http://localhost:3000
```

The Vite dev server proxies `/api/*` → `http://localhost:5000`.

---

## 🔐 Role-Based Access

| Feature                  | Admin | Member |
|--------------------------|-------|--------|
| Create projects          | ✅    | ❌     |
| Delete projects          | ✅    | ❌     |
| Add/remove members       | ✅    | ❌     |
| Create tasks             | ✅    | ❌     |
| View assigned projects   | ✅    | ✅     |
| Update own task status   | ✅    | ✅     |

---

## 🌐 REST API Reference

### Auth
| Method | Endpoint            | Description              |
|--------|---------------------|--------------------------|
| POST   | /api/auth/register  | Register new user        |
| POST   | /api/auth/login     | Login & get JWT token    |
| GET    | /api/auth/me        | Get current user (auth)  |
| GET    | /api/auth/users     | Get all users (auth)     |

### Projects
| Method | Endpoint                          | Role   |
|--------|-----------------------------------|--------|
| GET    | /api/projects                     | All    |
| POST   | /api/projects                     | Admin  |
| GET    | /api/projects/:id                 | All    |
| PUT    | /api/projects/:id                 | Admin  |
| DELETE | /api/projects/:id                 | Admin  |
| POST   | /api/projects/:id/members         | Admin  |
| DELETE | /api/projects/:id/members/:userId | Admin  |

### Tasks
| Method | Endpoint                       | Role   |
|--------|--------------------------------|--------|
| GET    | /api/tasks/dashboard           | All    |
| GET    | /api/tasks/project/:projectId  | All    |
| POST   | /api/tasks                     | All    |
| PUT    | /api/tasks/:id                 | All*   |
| DELETE | /api/tasks/:id                 | Admin  |

*Members can only update status of tasks assigned to them.

---

## 🚀 Deployment on Railway

### Backend

1. Create a new Railway project
2. Add a service → **Deploy from GitHub** → select your repo, `backend/` folder
3. Add environment variables in Railway dashboard:
   ```
   MONGO_URI=<your Atlas URI>
   JWT_SECRET=<strong random secret>
   JWT_EXPIRE=7d
   NODE_ENV=production
   PORT=5000
   ```
4. Railway auto-detects `npm start` from `package.json`

### Frontend

1. Add another Railway service → `frontend/` folder
2. Set **Build Command**: `npm run build`
3. Set **Start Command**: `npx serve dist`  
   OR use Railway's static site option
4. Set environment variable:
   ```
   VITE_API_URL=https://<your-backend-railway-url>
   ```
5. Update `frontend/src/services/api.js` base URL if not using proxy:
   ```js
   const API_URL = import.meta.env.VITE_API_URL + '/api';
   ```

---

## 📤 GitHub Upload Steps

```bash
# From the root TaskManager/ folder
git init
git add .
git commit -m "feat: Team Task Manager full-stack app"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

---

## 🌱 Environment Variables

**Backend** (`backend/.env`):
```env
PORT=5000
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/TaskManager
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
```

---

## 🎨 UI Features

- **Glassmorphism** — frosted glass cards with blur & transparency
- **Gradient theme** — purple → neon blue → pink gradients
- **Framer Motion** — page transitions, card animations, progress bars
- **Kanban board** — 3-column task view (To Do / In Progress / Done)
- **Poppins font** — premium SaaS typography
- **Dark mode** — deep space dark background
- **Fully responsive** — mobile-first layout with collapsible sidebar

---

## 📝 License

MIT
