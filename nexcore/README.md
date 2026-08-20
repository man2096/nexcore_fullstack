# Nexcore Technologies — Full Stack Website

> Node.js + MongoDB + Express backend with a fully connected HTML/CSS/JS frontend.

---

## Project Structure

```
nexcore/
├── backend/
│   ├── models/
│   │   ├── Admin.js          # Admin user (JWT auth, bcrypt passwords)
│   │   ├── Contact.js        # Contact form submissions
│   │   ├── Project.js        # Portfolio/work projects
│   │   └── Subscriber.js     # Newsletter subscribers
│   ├── middleware/
│   │   └── auth.js           # JWT protect + superAdmin middleware
│   ├── routes/
│   │   ├── auth.js           # Login, register, profile, password change
│   │   ├── contact.js        # Contact form submit + admin CRUD
│   │   ├── projects.js       # Portfolio CRUD
│   │   └── newsletter.js     # Subscribe / unsubscribe
│   ├── utils/
│   │   └── email.js          # Nodemailer — confirmation + admin alert emails
│   ├── server.js             # Express app, MongoDB connect, seeder
│   ├── .env.example          # Environment variable template
│   └── package.json
│
└── frontend/
    └── public/
        ├── index.html        # Full website — all pages, live API calls
        └── api.js            # API client (fetch wrapper)
```

---

## Quick Start

### 1. Prerequisites
- Node.js 18+
- MongoDB (local `mongod` or MongoDB Atlas URI)

### 2. Backend Setup

```bash
cd backend
npm install

# Copy and edit environment variables
cp .env.example .env
# → Set MONGO_URI, JWT_SECRET, SMTP credentials

npm run dev   # Development (nodemon)
# or
npm start     # Production
```

The server starts on **http://localhost:5000**

On first start, MongoDB is seeded with 6 portfolio projects automatically.

### 3. Frontend

Open `frontend/public/index.html` in a browser or serve it:

```bash
# Simple static server (Python)
cd frontend/public
python3 -m http.server 3000

# Or use VS Code Live Server / any static host
```

The API URL is configured in `index.html`:
```html
<script>window.NEXCORE_API_URL = 'http://localhost:5000/api';</script>
```
Change this to your deployed backend URL in production.

---

## API Reference

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/contact` | Submit contact form |
| `GET` | `/api/projects` | List published projects (filter by `?category=Web App`) |
| `GET` | `/api/projects/:slug` | Single project detail |
| `POST` | `/api/newsletter/subscribe` | Subscribe to newsletter |
| `GET` | `/api/newsletter/unsubscribe/:token` | Unsubscribe by token |
| `GET` | `/api/health` | Server + DB health check |

### Admin Endpoints (JWT required)

**Auth**
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Create first admin (no auth) / add admin (superAdmin) |
| `POST` | `/api/auth/login` | Returns JWT token |
| `GET` | `/api/auth/me` | Current admin profile |
| `PATCH` | `/api/auth/password` | Change password |

**Contacts**
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/contact` | List all with `?status=new&search=&page=1` |
| `GET` | `/api/contact/stats` | Dashboard counts (total, today, by status) |
| `GET` | `/api/contact/:id` | Single (auto-marks as read) |
| `PATCH` | `/api/contact/:id` | Update status / admin notes |
| `DELETE` | `/api/contact/:id` | Delete |

**Projects**
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/projects` | Create project |
| `PUT` | `/api/projects/:id` | Update project |
| `DELETE` | `/api/projects/:id` | Delete project |

**Newsletter**
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/newsletter` | List subscribers `?active=true` |

---

## Creating Your First Admin

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Man Patel","email":"admin@nexcore.in","password":"yourpassword"}'
```

The first registration is automatically `superadmin` — no token needed.

---

## Frontend Features

| Feature | Implementation |
|---------|----------------|
| Contact form | Validates client-side → POST `/api/contact` → success state |
| Work/portfolio | Loads from API on page visit, with category filter |
| Newsletter | Email subscribe → POST `/api/newsletter/subscribe` |
| Toast notifications | Success/error feedback on all actions |
| Graceful fallback | Work page shows static cards if API is unreachable |
| Responsive | Mobile nav, stacked grid at 768px |

---

## Production Deployment

### Backend (e.g., Railway, Render, EC2)
1. Set `NODE_ENV=production` and all `.env` values
2. `npm start`

### Frontend (Vercel, Netlify, or same server)
- Set `window.NEXCORE_API_URL` to your production backend URL
- Deploy `frontend/public/` as a static site

### Serve both from one Node process
The `server.js` already serves `frontend/public/` in production mode:
```env
NODE_ENV=production
```

---

## Tech Stack

**Backend**  
Express · MongoDB / Mongoose · JWT (jsonwebtoken) · bcryptjs · Nodemailer · Helmet · express-rate-limit · express-validator

**Frontend**  
Vanilla HTML/CSS/JS · Space Grotesk + Space Mono fonts · Fetch API

**Database Collections**  
`admins` · `contacts` · `projects` · `subscribers`
