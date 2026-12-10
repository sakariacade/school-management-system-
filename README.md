# 🏫 Dugsi Academy — School Management System

A full-featured bilingual (**English + Somali**) school management system built with React, Node.js, and MySQL.

🌐 **Live System:** 👉 **[https://sakariacade.github.io/school-management-system-/](https://sakariacade.github.io/school-management-system-/)**
🔐 **Initial Setup:** See local security config; change initial passwords immediately after first sign-in via **User Menu → Change Password**.

## 📋 Features

| Module | Description |
|--------|-------------|
| 📊 Dashboard | Statistics, charts, attendance overview |
| 👨‍🎓 Students | Enrollment, profiles, search & filter |
| 👨‍🏫 Teachers | Staff management, subjects |
| 🏫 Classes | Class & section management |
| ✅ Attendance | Daily attendance marking & reports |
| 📝 Examinations | Exams, results, report cards |
| 💰 Fees | Fee collection, receipts, tracking |
| 👨‍👩‍👧 Parents | Parent portal with child progress |
| 📅 Timetable | Class schedules (color-coded grid) |
| 📄 Reports | Printable reports for all modules |

## 🛠 Tech Stack

- **Frontend:** React 18 + Vite + Tailwind CSS + i18next (English/Somali)
- **Backend:** Node.js + Express + JWT Auth
- **Database:** MySQL
- **UI:** Recharts, Lucide Icons, Headless UI

## 🚀 Setup Instructions

### 1. Prerequisites
- Node.js ≥ 18
- MySQL ≥ 8.0
- npm ≥ 9

### 2. Database Setup
```sql
-- Create database
CREATE DATABASE school_management;

-- Then import the schema:
-- Open MySQL Workbench or run:
mysql -u root -p school_management < backend/database/schema.sql
```

### 3. Backend Setup
```bash
cd backend
npm install
```

Edit `.env` if needed:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASS=         # your MySQL password
DB_NAME=school_management
JWT_SECRET=dugsi_academy_secret_key_2024
JWT_EXPIRES_IN=24h
```

Start backend:
```bash
npm run dev    # development (nodemon)
# or
npm start      # production
```

### 4. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

App opens at **http://localhost:5173**

## 🔐 Default Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `admin123` |
| Teacher | `firstname.lastname` | `teacher123` |
| Parent | `firstname.lastname` | `parent123` |

## 📁 Project Structure

```
school-management-system/
├── backend/
│   ├── config/database.js
│   ├── middleware/auth.js, roleCheck.js
│   ├── routes/ (10 route files)
│   ├── database/schema.sql
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/Layout/
    │   ├── components/common/
    │   ├── context/AuthContext.jsx
    │   ├── i18n/ (en.json, so.json)
    │   ├── pages/ (10 modules × 3-5 pages)
    │   ├── services/api.js
    │   └── utils/helpers.js
    └── package.json
```

## 🌐 Language Support
Toggle between **English** and **Somali** (Af Soomaali) using the 🌐 button in the header.

## 🖨 Print Support
All reports and receipts include print styles. Use browser Print (Ctrl+P).

---
Built with ❤️ for Dugsi Academy
