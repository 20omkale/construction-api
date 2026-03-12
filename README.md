# 🏗️ Construction Management API

A production-ready REST API for managing construction projects, users, and Daily Progress Reports (DPR) — built with **Node.js (Express)**, **MySQL**, and **Sequelize ORM**.

---

## 📦 Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (v18+) |
| Framework | Express.js v4 |
| Database | MySQL 8.0+ |
| ORM | Sequelize v6 |
| Authentication | JWT (jsonwebtoken) |
| Password Hashing | bcryptjs |
| Validation | express-validator |
| Environment | dotenv |

---

## 🗄️ Database Schema

```
users
  └─< projects       (created_by → users.id)
  └─< daily_reports  (user_id → users.id)

projects
  └─< daily_reports  (project_id → projects.id, CASCADE DELETE)
```

### Tables

**users** — `id, name, email, password_hash, phone, role(admin|manager|worker), created_at, updated_at`

**projects** — `id, name, description, location, budget, start_date, end_date, status(planned|active|completed), created_by(FK→users), created_at, updated_at`

**daily_reports** — `id, project_id(FK→projects), user_id(FK→users), date, work_description, weather, worker_count, created_at, updated_at`

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js v18 or higher
- MySQL 8.0 or higher
- npm

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd construction-api
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_NAME=construction_db
DB_USER=root
DB_PASSWORD=your_mysql_password

JWT_SECRET=your_super_secret_jwt_key_minimum_32_chars
JWT_EXPIRES_IN=7d
BCRYPT_SALT_ROUNDS=12
```

### 3. Set Up Database

**Option A — Using the SQL script (recommended):**
```bash
mysql -u root -p < scripts/schema.sql
```

**Option B — Using Sequelize migration:**
```bash
# First create the database manually
mysql -u root -p -e "CREATE DATABASE construction_db;"

# Then run migration
npm run db:migrate
```

### 4. Start the Server

```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

Server starts at: `http://localhost:3000`

---

## 🔐 Authentication Flow

1. **Register** a user → `POST /auth/register`
2. **Login** to get token → `POST /auth/login` → returns `JWT token`
3. **Use token** in all protected requests:
   ```
   Authorization: Bearer <your_jwt_token>
   ```

### Role Permissions

| Action | admin | manager | worker |
|---|:---:|:---:|:---:|
| Register/Login | ✅ | ✅ | ✅ |
| View projects | ✅ | ✅ | ✅ |
| Create project | ✅ | ✅ | ❌ |
| Update project | ✅ | own only | ❌ |
| Delete project | ✅ | ❌ | ❌ |
| Create DPR | ✅ | ✅ | ✅ |
| View DPRs | ✅ | ✅ | ✅ |
| Update DPR | ✅ | own only | own only |
| Delete DPR | ✅ | ❌ | ❌ |

---

## 📡 API Endpoints

### Base URL: `http://localhost:3000`

---

### 🔑 Authentication

#### POST `/auth/register` — Register new user
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "John@123",
    "phone": "+91-9876543210",
    "role": "manager"
  }'
```
**Response 201:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "userId": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "manager",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

#### POST `/auth/login` — Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "John@123"
  }'
```
**Response 200:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "manager"
    }
  }
}
```

---

#### GET `/auth/me` — Get current user *(requires token)*
```bash
curl http://localhost:3000/auth/me \
  -H "Authorization: Bearer <token>"
```

---

### 📁 Projects

#### POST `/projects` — Create project *(admin/manager)*
```bash
curl -X POST http://localhost:3000/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "name": "City Bridge Construction",
    "description": "Construction of the main city bridge over River Mula",
    "start_date": "2026-03-15",
    "end_date": "2026-12-31",
    "status": "active",
    "budget": 5000000.00,
    "location": "Pune, Maharashtra"
  }'
```
**Response 201:**
```json
{
  "success": true,
  "message": "Project created successfully",
  "data": {
    "projectId": 1,
    "name": "City Bridge Construction",
    "status": "active",
    "budget": "5000000.00"
  }
}
```

---

#### GET `/projects` — List all projects
```bash
# All projects
curl http://localhost:3000/projects \
  -H "Authorization: Bearer <token>"

# Filter by status + pagination
curl "http://localhost:3000/projects?status=active&limit=5&offset=0" \
  -H "Authorization: Bearer <token>"

# Search by name/location
curl "http://localhost:3000/projects?search=bridge" \
  -H "Authorization: Bearer <token>"
```
**Response 200:**
```json
{
  "success": true,
  "data": {
    "total": 3,
    "limit": 10,
    "offset": 0,
    "projects": [...]
  }
}
```

---

#### GET `/projects/:id` — Get project details + DPRs
```bash
curl http://localhost:3000/projects/1 \
  -H "Authorization: Bearer <token>"
```

---

#### PUT `/projects/:id` — Update project *(admin/manager)*
```bash
curl -X PUT http://localhost:3000/projects/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "status": "completed",
    "description": "Updated description"
  }'
```

---

#### DELETE `/projects/:id` — Delete project *(admin only)*
```bash
curl -X DELETE http://localhost:3000/projects/1 \
  -H "Authorization: Bearer <token>"
```

---

### 📋 Daily Progress Reports (DPR)

#### POST `/projects/:id/dpr` — Create DPR
```bash
curl -X POST http://localhost:3000/projects/1/dpr \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "date": "2026-03-12",
    "work_description": "Completed foundation work on the east wing. Concrete poured in sections A1 through A5. Steel reinforcement installed.",
    "weather": "Sunny, 28°C",
    "worker_count": 45
  }'
```
**Response 201:**
```json
{
  "success": true,
  "message": "Daily Progress Report created successfully",
  "data": {
    "dprId": 1,
    "project_id": 1,
    "date": "2026-03-12",
    "worker_count": 45
  }
}
```

---

#### GET `/projects/:id/dpr` — List DPRs for a project
```bash
# All DPRs
curl http://localhost:3000/projects/1/dpr \
  -H "Authorization: Bearer <token>"

# Filter by date
curl "http://localhost:3000/projects/1/dpr?date=2026-03-12" \
  -H "Authorization: Bearer <token>"
```

---

#### GET `/projects/:id/dpr/:dprId` — Single DPR
```bash
curl http://localhost:3000/projects/1/dpr/1 \
  -H "Authorization: Bearer <token>"
```

---

#### PUT `/projects/:id/dpr/:dprId` — Update DPR
```bash
curl -X PUT http://localhost:3000/projects/1/dpr/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "weather": "Cloudy, 24°C",
    "worker_count": 50
  }'
```

---

#### DELETE `/projects/:id/dpr/:dprId` — Delete DPR *(admin only)*
```bash
curl -X DELETE http://localhost:3000/projects/1/dpr/1 \
  -H "Authorization: Bearer <token>"
```

---

## 📊 HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized (no/invalid token) |
| 403 | Forbidden (insufficient role) |
| 404 | Not Found |
| 500 | Internal Server Error |

---

## 📁 Project Structure

```
construction-api/
├── src/
│   ├── app.js                  # Entry point, middleware setup
│   ├── config/
│   │   └── database.js         # Sequelize connection
│   ├── models/
│   │   ├── index.js            # Associations
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── DailyReport.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── projectController.js
│   │   └── dprController.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── projects.js
│   │   └── dpr.js
│   ├── middleware/
│   │   ├── auth.js             # JWT verify + RBAC
│   │   └── errorHandler.js     # Centralized error handling
│   └── validators/
│       └── index.js            # express-validator rules
├── scripts/
│   ├── schema.sql              # MySQL DDL script
│   └── migrate.js              # Sequelize sync script
├── .env.example
├── package.json
└── README.md
```

---

## 🔧 Default Admin Account (seed data in schema.sql)

```
Email:    admin@construction.com
Password: Admin@123
Role:     admin
```

> ⚠️ Change this password immediately in production!

---

## 🛡️ Security Features

- Passwords hashed with **bcryptjs** (12 salt rounds)
- **JWT** tokens with configurable expiry
- **Role-Based Access Control** (RBAC) on all endpoints
- Input validation on all request bodies
- SQL injection prevented by Sequelize parameterized queries
- Sensitive fields excluded from API responses

---

## 📬 Postman Collection

Import `postman_collection.json` into Postman:
1. Open Postman → Import → Upload `postman_collection.json`
2. Set environment variable `base_url = http://localhost:3000`
3. Run **Register** then **Login** — token auto-saves to collection variable
4. All other requests use `{{token}}` automatically
