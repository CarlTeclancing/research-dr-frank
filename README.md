# CoReCe — Continua Research Center
### Full-Stack CMS Platform

A production-ready scientific research platform with a public website and private admin dashboard.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS + React Router |
| Backend | Node.js + Express.js |
| Database | MySQL |
| Auth | JWT + bcryptjs |
| Uploads | Multer |

---

## Project Structure

```
corece/
├── backend/
│   ├── config/
│   │   ├── db.js              # MySQL connection pool
│   │   └── schema.sql         # DB schema + seed data
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── postsController.js
│   │   ├── pagesController.js
│   │   └── uploadController.js
│   ├── middleware/
│   │   ├── auth.js            # JWT middleware
│   │   └── upload.js          # Multer middleware
│   ├── routes/
│   │   ├── auth.js
│   │   ├── posts.js
│   │   ├── pages.js
│   │   └── upload.js
│   ├── uploads/               # Image uploads (auto-created)
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/        # Navbar, Footer, Layout, Toast...
│   │   ├── context/           # AuthContext (JWT state)
│   │   ├── dashboard/         # Admin CMS pages
│   │   ├── hooks/             # useToast
│   │   ├── pages/             # Public website pages
│   │   ├── utils/             # Axios API client
│   │   ├── App.jsx            # All routes
│   │   ├── main.jsx
│   │   └── index.css          # Design system
│   ├── package.json
│   └── .env.example
│
├── nginx.conf                 # VPS deployment config
└── README.md
```

---

## Local Development Setup

### Prerequisites
- Node.js 18+
- MySQL 8+

### 1. Database

```bash
mysql -u root -p
```
```sql
CREATE DATABASE corece_db;
EXIT;
```
```bash
mysql -u root -p corece_db < backend/config/schema.sql
```

### 2. Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=corece_db
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d
```

```bash
npm install
node server.js
# ✅ API running at http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
```

`.env` should contain:
```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm install
npm run dev
# ✅ App running at http://localhost:5173
```

---

## Default Admin Credentials

| Field | Value |
|---|---|
| URL | http://localhost:5173/dashboard |
| Email | admin@corece.org |
| Password | Admin@CoReCe2024 |

> ⚠️ Change the password after first login via Settings or the DB.

---

## API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/auth/login | — | Login, returns JWT |
| POST | /api/auth/forgot-password | — | Generate password reset code |
| POST | /api/auth/reset-password | — | Reset password using email + code |
| GET | /api/auth/me | ✓ | Get current user |
| PUT | /api/auth/change-password | ✓ | Change password |

### Posts
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /api/posts | — | List all posts |
| GET | /api/posts/:id | — | Get single post |
| POST | /api/posts | ✓ | Create post |
| PUT | /api/posts/:id | ✓ | Update post |
| DELETE | /api/posts/:id | ✓ | Delete post |

### Pages
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /api/pages/:name | — | Get page content |
| PUT | /api/pages/:name | ✓ | Update page content |

### Upload
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/upload | ✓ | Upload image (multipart/form-data, field: `image`) |

---

## Public Pages

| Route | Page |
|---|---|
| / | Homepage |
| /about | About CoReCe |
| /research | Research domains + publications |
| /services | Services |
| /contact | Contact form |

## Dashboard Routes

| Route | Page |
|---|---|
| /dashboard/login | Admin login |
| /dashboard | Overview & stats |
| /dashboard/posts | All posts (edit/delete) |
| /dashboard/posts/new | Create post |
| /dashboard/posts/edit/:id | Edit post |
| /dashboard/pages | Page content editor |

---

## VPS Deployment

### 1. Install dependencies on server

```bash
sudo apt update && sudo apt install -y nodejs npm mysql-server nginx
npm install -g pm2
```

### 2. Clone & configure

```bash
git clone your-repo /var/www/corece-app
cd /var/www/corece-app
```

Configure `.env` files as above with production values.

### 3. Setup database

```bash
mysql -u root -p < backend/config/schema.sql
```

### 4. Start backend with PM2

```bash
cd backend
npm install
pm2 start server.js --name corece-api
pm2 save
pm2 startup
```

### 5. Build & deploy frontend

```bash
cd frontend
npm install
VITE_API_URL=https://yourdomain.com/api npm run build
sudo cp -r dist/* /var/www/corece/
```

### 6. Configure Nginx

```bash
sudo cp nginx.conf /etc/nginx/sites-available/corece
sudo ln -s /etc/nginx/sites-available/corece /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

### 7. SSL with Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## Vercel Deployment

This repo can be deployed to Vercel from the repository root:

- The React frontend is built from `frontend/`
- `vercel.json` deploys the frontend and Express backend as separate Vercel services
- `/api/*` requests are routed to the backend first; other requests go to the frontend
- The frontend service rewrites client-side routes to `/index.html`, so direct links and refreshes work. Existing static files retain their normal routes.
- Deploy from the repository root so Vercel reads the service configuration. Redeploy after changing `vercel.json`.
- CORS allows `https://www.corece-cmr.org` and `https://corece-cmr.org`. `FRONTEND_URL` can add comma-separated origins (trailing slashes are accepted). Local Vite origins are also allowed outside production.

### Environment Variables

Set these in your Vercel project before the first production deploy:

```env
VITE_API_URL=https://your-vercel-domain.vercel.app/api
FRONTEND_URL=https://your-vercel-domain.vercel.app
DB_HOST=your-db-host
DB_USER=your-db-user
DB_PASSWORD=your-db-password
DB_NAME=your-db-name
JWT_SECRET=your-long-random-secret
JWT_EXPIRES_IN=7d
UPLOAD_PATH=uploads
ADMIN_SECRET_KEY=your-admin-secret
```

### Important Limitation

The current upload system stores files on the local filesystem using Multer. That works in local development, but Vercel serverless storage is ephemeral, so uploaded files will not persist reliably between invocations or deployments.

For production on Vercel, move uploads to persistent object storage such as Vercel Blob, Cloudinary, AWS S3, or Supabase Storage.

---

## Color System

| Token | Hex | Usage |
|---|---|---|
| Lemon Green | #2B9348 | Buttons, links, active states, borders, highlights |
| Light Lemon Green | #45B85F | Hover effects, gradients, tags |
| Dark 900 | #020817 | Page background |
| Dark 800 | #040f24 | Card backgrounds |
| Dark 700 | #071a38 | Elevated surfaces |

---

#

## License

© 2024 Continua Research Center (CoReCe). All rights reserved.
