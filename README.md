# CodeAlpha Tasks Repository

Welcome to the **CodeAlpha Tasks** repository. This repository contains the completed tasks for the CodeAlpha Internship, organized into dedicated task folders.

---

## 📁 Repository Structure

```
codealpha_tasks/
├── task 1/                     # Task 1: URL Shortener
│   ├── static/
│   │   ├── style.css           # Modern, custom responsive styling
│   │   └── script.js           # Interactive UI logic & API handling
│   ├── templates/
│   │   ├── index.html          # Main web application interface
│   │   └── 404.html            # Custom not-found redirect template
│   ├── app.py                  # Flask backend & Supabase Postgres API
│   ├── schema.sql              # Database schema for Supabase
│   ├── requirements.txt        # Python package dependencies
│   ├── .env.example            # Environment configuration template
│   └── README.md               # Task 1 detailed documentation & setup guide
│
├── task 2/                     # Task 2: Full-Stack Event Registration & Management System
│   ├── backend/                # Node.js + Express + TypeScript + MongoDB REST API
│   │   ├── src/
│   │   │   ├── config/         # Database and environment configurations
│   │   │   ├── controllers/    # Auth, Events, Registrations, Organizer, Admin
│   │   │   ├── middleware/     # JWT Auth, RBAC, Validation & Error Handling
│   │   │   ├── models/         # Mongoose schemas (User, Event, Registration)
│   │   │   ├── routes/         # Modular REST API endpoints
│   │   │   ├── scripts/        # Database seed and automated verification scripts
│   │   │   ├── utils/          # API response wrappers & JWT utilities
│   │   │   ├── app.ts          # Express application setup
│   │   │   └── server.ts       # Server entry point
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── frontend/               # React 18 + TypeScript + Vite + Custom CSS
│   │   ├── src/
│   │   │   ├── components/     # Reusable UI & role-protected components
│   │   │   ├── context/        # Auth & Toast state providers
│   │   │   ├── hooks/          # Custom react hooks
│   │   │   ├── pages/          # Full multi-role responsive pages
│   │   │   ├── services/       # Axios API client services
│   │   │   ├── styles/         # Glassmorphism & responsive CSS design system
│   │   │   └── types/          # TypeScript interface definitions
│   │   ├── package.json
│   │   └── vite.config.ts
│   └── README.md               # Task 2 detailed documentation & API reference
│
├── .gitignore                  # Global repository gitignore rules
└── README.md                   # Main repository overview (this file)
```

---

## 🚀 Tasks Overview

### 🔗 [Task 1: URL Shortener](./task%201/README.md)
A high-performance Flask + Supabase (PostgreSQL) URL shortener application. Users can submit long URLs to generate compact, shareable short codes with real-time click tracking, duplicate prevention, and clean aesthetic UI.

- **Tech Stack**: Python (Flask), Supabase (PostgreSQL / `supabase-py`), Vanilla HTML5/CSS3/JavaScript
- **Key Features**:
  - URL hashing / 6-character random alphanumeric code generation with collision retry
  - Duplicate detection to return existing short links without bloating database
  - Real-time click count tracking on redirects
  - Custom 404 page for non-existent short links
  - Fast single-click clipboard copying with visual feedback
- **Guide**: See [task 1/README.md](./task%201/README.md) for database setup and running instructions.

---

### 🎟️ [Task 2: Full-Stack Event Registration & Management System](./task%202/README.md)
An enterprise-grade, full-stack event registration and management platform featuring comprehensive Role-Based Access Control (RBAC), multi-ticket tier registrations, dynamic search & filtering, live organizer analytics, attendee check-in / status management, and admin oversight.

- **Tech Stack**:
  - **Backend**: Node.js, Express, TypeScript, MongoDB (Mongoose), JWT Authentication, Bcrypt
  - **Frontend**: React 18, TypeScript, Vite, React Router v6, Lucide Icons, Custom Design System
- **Key Features**:
  - 3-tier Role-Based Access Control (`attendee`, `organizer`, `admin`)
  - Event discovery with live category filtering, date filters, price filtering, and debounce search
  - Multi-tier ticket booking with real-time capacity constraints and ticket validation
  - Interactive Organizer Dashboard with revenue metrics, attendee management, and CSV export
  - Admin Dashboard for platform-wide user and event moderation
  - Toast notification system, responsive modal dialogs, and mobile-ready interface
- **Guide**: See [task 2/README.md](./task%202/README.md) for backend and frontend setup instructions.

---

## 🛠️ Quick Start

### Running Task 1 (URL Shortener)
```bash
cd "task 1"
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env   # Configure your SUPABASE_URL and SUPABASE_KEY
python app.py
```
Open [http://localhost:5000](http://localhost:5000) in your browser.

---

### Running Task 2 (Event Management System)

#### Backend:
```bash
cd "task 2/backend"
npm install
cp .env.example .env   # Configure PORT, MONGO_URI, and JWT_SECRET
npm run seed           # Seed demo events and user accounts
npm run dev
```

#### Frontend:
```bash
cd "task 2/frontend"
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 👤 Author
- **GitHub**: [@sharyou07](https://github.com/sharyou07)
- **Repository**: [https://github.com/sharyou07/codealpha_tasks.git](https://github.com/sharyou07/codealpha_tasks.git)
