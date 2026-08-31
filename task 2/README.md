# EventHub - Event Registration & Management Platform

An enterprise-grade, full-stack event registration and management system built with **React**, **Node.js**, **Express**, **TypeScript**, and **MongoDB** (with Mongoose ODM).

---

## 🌟 Key Features

1. **Public Event Discovery**: Search, filter by category (Technology, Hackathons, Workshops, Cultural, Sports, Conferences), filter by date, and real-time seat availability.
2. **Event Details & Availability**: Real-time capacity bar, organizer info, venue, countdown, and dynamic registration button states.
3. **One-Click Event Registration**: Atomically updates capacity, enforces constraints, and records participation.
4. **Duplicate Registration Prevention**: Backed by a **unique compound index on `(user, event)`** in MongoDB and atomic controller guards.
5. **My Registrations Dashboard**: Categorized into **Upcoming**, **Past**, and **Cancelled** registrations with confirmation dialog for cancellations.
6. **Registration Cancellation**: Releases reserved seats back to the public pool and moves registration to cancelled history.
7. **Organizer Portal**:
   - Dashboard with live KPI analytics: Total Events, Upcoming Events, Total Registrations, Available Seats, Cancelled Events.
   - Event creation & editing with capacity guards.
   - Live Attendee Roster with attendee details, registration timestamps, and instant search.
8. **Admin Control Center**: Platform-wide metrics, user directory, event audits, and status breakdown.
9. **Role-Based Access Control & Strict Redirects**:
   - Unauthenticated users redirected to `/login` with return query.
   - Role redirects: `USER` → `/events`, `ORGANIZER` → `/organizer`, `ADMIN` → `/admin`.
   - Users attempting organizer routes are redirected to `/events`.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, TypeScript, React Router DOM v6, Axios, Lucide Icons, Custom Responsive CSS Design System.
- **Backend**: Node.js, Express.js, TypeScript, bcryptjs, jsonwebtoken, express-validator, cors, dotenv.
- **Database**: MongoDB & Mongoose ODM (includes embedded MongoMemoryServer fallback for zero-setup execution).

---

## 🏗️ Project Structure

```
root/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.ts                  # MongoDB connection & smart memory fallback
│   │   │   └── env.ts                 # Validated environment settings
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts     # Register, Login, Me
│   │   │   ├── event.controller.ts    # List, Get, Create, Update, Delete
│   │   │   ├── registration.controller.ts # Register, Cancel, My Registrations
│   │   │   ├── organizer.controller.ts# Dashboard stats, Attendee roster
│   │   │   └── admin.controller.ts    # System telemetry, User audit
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts     # JWT Bearer token validation
│   │   │   ├── role.middleware.ts     # Role authorization guard (USER, ORGANIZER, ADMIN)
│   │   │   ├── validate.middleware.ts # Express-validator runner
│   │   │   └── error.middleware.ts    # Error handler & 404 handler
│   │   ├── models/
│   │   │   ├── User.ts                # User schema (bcrypt hash, role enum)
│   │   │   ├── Event.ts               # Event schema (virtuals, capacity, dates)
│   │   │   └── Registration.ts        # Compound unique index (user + event)
│   │   ├── routes/
│   │   │   ├── auth.routes.ts
│   │   │   ├── event.routes.ts
│   │   │   ├── registration.routes.ts
│   │   │   ├── organizer.routes.ts
│   │   │   ├── admin.routes.ts
│   │   │   └── index.ts
│   │   ├── utils/
│   │   │   ├── apiResponse.ts         # Standardized { success, message, data }
│   │   │   └── jwt.ts                 # Token sign & verification
│   │   ├── scripts/
│   │   │   ├── seed.ts                # Realistic seed data script
│   │   │   └── testEndpoints.ts       # Automated backend test suite
│   │   ├── app.ts                     # Express application definition
│   │   └── server.ts                  # Server bootstrap & port listener
│   ├── .env.example
│   ├── tsconfig.json
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   │   ├── ProtectedRoute.tsx
│   │   │   │   └── RoleProtectedRoute.tsx
│   │   │   ├── common/
│   │   │   │   ├── Badge.tsx
│   │   │   │   ├── EmptyState.tsx
│   │   │   │   ├── ErrorMessage.tsx
│   │   │   │   ├── Footer.tsx
│   │   │   │   ├── LoadingSpinner.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   └── Navbar.tsx
│   │   │   └── events/
│   │   │       ├── EventCard.tsx
│   │   │       ├── FilterPanel.tsx
│   │   │       └── SearchBar.tsx
│   │   ├── context/
│   │   │   ├── AuthContext.tsx        # Authentication state & persistent token
│   │   │   └── ToastContext.tsx       # Toast notifications
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   └── useToast.ts
│   │   ├── pages/
│   │   │   ├── HomePage.tsx           # Hero showcase & featured events
│   │   │   ├── EventsPage.tsx         # Catalog with search & category filters
│   │   │   ├── EventDetailsPage.tsx   # Details, live seats & registration CTA
│   │   │   ├── LoginPage.tsx          # Login with quick test-user presets
│   │   │   ├── RegisterPage.tsx       # Register with role selector
│   │   │   ├── MyRegistrationsPage.tsx# Upcoming / Past / Cancelled tabs
│   │   │   ├── organizer/
│   │   │   │   ├── OrganizerDashboardPage.tsx
│   │   │   │   ├── ManageEventsPage.tsx
│   │   │   │   ├── CreateEventPage.tsx
│   │   │   │   ├── EditEventPage.tsx
│   │   │   │   └── EventRegistrationsPage.tsx
│   │   │   ├── admin/
│   │   │   │   └── AdminDashboardPage.tsx
│   │   │   └── NotFoundPage.tsx
│   │   ├── services/
│   │   │   ├── api.ts                 # Axios instance with interceptors
│   │   │   ├── authService.ts
│   │   │   ├── eventService.ts
│   │   │   ├── registrationService.ts
│   │   │   └── organizerService.ts
│   │   ├── styles/
│   │   │   └── index.css              # Custom modern design system
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
│
└── README.md
```

---

## 🗄️ Database Design & Models

### 1. User Model (`User`)
| Field | Type | Attributes | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Unique user identifier |
| `name` | String | Required, Trimmed | Full name (2-100 chars) |
| `email` | String | Required, Unique, Lowercase | Valid email address |
| `password` | String | Required | Salted & hashed using `bcrypt` |
| `role` | String | Enum: `USER`, `ORGANIZER`, `ADMIN` | Default: `USER` |
| `createdAt` / `updatedAt` | Date | Timestamp | Automatic timestamps |

### 2. Event Model (`Event`)
| Field | Type | Attributes | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Unique event identifier |
| `title` | String | Required, Trimmed | Event title |
| `description` | String | Required | Full description |
| `category` | String | Required | E.g., `Technology`, `Workshop`, `Hackathon` |
| `date` | String | Required | Date in `YYYY-MM-DD` |
| `startTime` / `endTime`| String | Required | E.g., `10:00`, `17:00` |
| `venue` | String | Required | Venue name / Auditorium |
| `location` | String | Required | City or campus location |
| `organizer` | ObjectId | Ref: `User`, Required | Creator of the event |
| `capacity` | Number | Required, Min: 1 | Maximum attendee seats |
| `registrationCount` | Number | Default: 0 | Current confirmed attendees |
| `image` | String | Optional | Image URL |
| `status` | String | Enum: `UPCOMING`, `ONGOING`, `COMPLETED`, `CANCELLED` | Default: `UPCOMING` |

### 3. Registration Model (`Registration`)
| Field | Type | Attributes | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Registration record ID |
| `user` | ObjectId | Ref: `User`, Required | User who registered |
| `event` | ObjectId | Ref: `Event`, Required | Event registered for |
| `registrationDate` | Date | Default: `Date.now` | Registration timestamp |
| `status` | String | Enum: `REGISTERED`, `CANCELLED` | Default: `REGISTERED` |

> **Unique Compound Index**: `{ user: 1, event: 1 }` prevents the same user from creating duplicate active registrations for the same event at the database engine level.

---

## 📡 REST API Documentation

Base URL: `http://localhost:5000/api`

### Authentication Endpoints

#### `POST /auth/register`
- **Auth**: Public
- **Request Body**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "USER"
  }
  ```
- **Response**: `201 Created`
  ```json
  {
    "success": true,
    "message": "Registration successful! Welcome to the Event Platform.",
    "data": {
      "user": { "_id": "...", "name": "John Doe", "email": "john@example.com", "role": "USER" },
      "token": "eyJhbGciOi..."
    }
  }
  ```

#### `POST /auth/login`
- **Auth**: Public
- **Request Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Response**: `200 OK`

#### `GET /auth/me`
- **Auth**: Bearer Token
- **Response**: `200 OK` with current user object.

---

### Event Endpoints

#### `GET /events`
- **Auth**: Public
- **Query Params**: `search`, `category`, `date`, `status`, `sortBy`, `page`, `limit`
- **Response**: `200 OK` with list of events and pagination.

#### `GET /events/:id`
- **Auth**: Public (Enriched with registration status if logged in)
- **Response**: `200 OK` with event details, populated organizer, `isRegistered`, and `registrationStatus`.

#### `POST /events`
- **Auth**: Bearer Token (`ORGANIZER` or `ADMIN`)
- **Request Body**:
  ```json
  {
    "title": "Tech Fest 2026",
    "description": "Annual technology convention",
    "category": "Technology",
    "date": "2026-09-15",
    "startTime": "10:00",
    "endTime": "17:00",
    "venue": "Main Auditorium",
    "location": "Innovation Campus",
    "capacity": 200
  }
  ```
- **Response**: `201 Created`

#### `PUT /events/:id`
- **Auth**: Bearer Token (`ORGANIZER` owner or `ADMIN`)
- **Response**: `200 OK`

#### `DELETE /events/:id`
- **Auth**: Bearer Token (`ORGANIZER` owner or `ADMIN`)
- **Response**: `200 OK` (Soft cancels event)

---

### Event Registration Endpoints

#### `POST /events/:eventId/register`
- **Auth**: Bearer Token (`USER`, `ORGANIZER`, `ADMIN`)
- **Response**: `201 Created`
  ```json
  {
    "success": true,
    "message": "Registration successful! See you at the event.",
    "data": {
      "registration": {
        "_id": "...",
        "user": { "_id": "...", "name": "John Doe", "email": "john@example.com" },
        "event": { "_id": "...", "title": "Tech Fest 2026" },
        "status": "REGISTERED"
      }
    }
  }
  ```
- **Errors**:
  - `400 Bad Request`: Event cancelled / event date passed / capacity exceeded (`"Event Full"`).
  - `409 Conflict`: User already registered.

#### `DELETE /events/:eventId/register`
- **Auth**: Bearer Token
- **Response**: `200 OK` (Marks status as `CANCELLED`, decrements `registrationCount`).

#### `GET /events/:eventId/registration-status`
- **Auth**: Bearer Token
- **Response**: `200 OK` (`{ registered: true, status: "REGISTERED" }`).

#### `GET /registrations/my`
- **Auth**: Bearer Token
- **Response**: `200 OK`
  ```json
  {
    "success": true,
    "data": {
      "upcoming": [...],
      "past": [...],
      "cancelled": [...],
      "total": 3
    }
  }
  ```

---

### Organizer & Admin Endpoints

#### `GET /organizer/dashboard`
- **Auth**: Bearer Token (`ORGANIZER` or `ADMIN`)
- **Response**: `200 OK` with `stats` (`totalEvents`, `upcomingEvents`, `totalRegistrations`, `availableSeats`, `cancelledEvents`) and `recentRegistrations`.

#### `GET /organizer/events`
- **Auth**: Bearer Token (`ORGANIZER` or `ADMIN`)
- **Response**: `200 OK` with events created by current organizer.

#### `GET /organizer/events/:eventId/registrations`
- **Auth**: Bearer Token (`ORGANIZER` owner or `ADMIN`)
- **Response**: `200 OK` with attendee roster list.

#### `GET /admin/dashboard`
- **Auth**: Bearer Token (`ADMIN`)
- **Response**: `200 OK` with platform-wide user and event telemetry.

---

## 🚦 Frontend Route & Redirect Matrix

| Route | Access | Component | Purpose |
|---|---|---|---|
| `/` | Public | `HomePage` | Hero banner & featured events |
| `/events` | Public | `EventsPage` | Search, category filters & event grid |
| `/events/:id` | Public | `EventDetailsPage` | Event details, capacity meter, Register CTA |
| `/login` | Public | `LoginPage` | User login with quick test logins |
| `/register` | Public | `RegisterPage` | Account creation with role selection |
| `/my-registrations` | Protected (`USER`) | `MyRegistrationsPage` | Tabbed registered tickets & cancellation |
| `/organizer` | Protected (`ORGANIZER`, `ADMIN`) | `OrganizerDashboardPage` | Metrics & recent activity |
| `/organizer/events` | Protected (`ORGANIZER`, `ADMIN`) | `ManageEventsPage` | Organizer event management |
| `/organizer/events/create` | Protected (`ORGANIZER`, `ADMIN`) | `CreateEventPage` | Create new event form |
| `/organizer/events/:id/edit` | Protected (`ORGANIZER`, `ADMIN`) | `EditEventPage` | Modify event form |
| `/organizer/events/:id/registrations` | Protected (`ORGANIZER`, `ADMIN`) | `EventRegistrationsPage` | Attendee roster table |
| `/admin` | Protected (`ADMIN`) | `AdminDashboardPage` | Platform telemetry & user directory |

### Redirect Rules:
- **Login Redirects**: `USER` → `/events`, `ORGANIZER` → `/organizer`, `ADMIN` → `/admin`.
- **Register Redirect**: → `/login`.
- **Event Registration Redirect**: → `/my-registrations`.
- **Create / Edit Event Redirect**: → `/organizer/events`.
- **Unauthenticated Access**: → `/login?redirect=...`.
- **Unauthorized Role Access**:
  - `USER` attempting `/organizer/*` → `/events`.
  - `ORGANIZER` attempting `/admin/*` → `/organizer`.

---

## 🔑 Seeded Test Accounts

| Role | Email | Password | Details |
|---|---|---|---|
| **USER** | `john@example.com` | `password123` | Standard attendee (registered for 2 events) |
| **USER** | `sarah@example.com` | `password123` | Standard attendee (registered for 2 events) |
| **ORGANIZER** | `organizer@example.com` | `password123` | Event organizer (created 5 events) |
| **ADMIN** | `admin@example.com` | `password123` | System administrator (full access) |

---

## 🚀 Setup & Execution Guide

### 1. Prerequisites
- Node.js (v18+)
- npm (v9+)
- MongoDB (Optional: The application automatically connects to local MongoDB or uses the built-in embedded engine for zero-setup execution).

### 2. Backend Setup
```bash
cd backend
npm install

# (Optional) Seed the database with sample users, events, and registrations
npm run seed

# Run automated backend test suite
npm test

# Start backend dev server on port 5000
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install

# Build check
npm run build

# Start frontend dev server on port 5173
npm run dev
```

### 4. Open in Browser
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`
- API Healthcheck: `http://localhost:5000/api/health`
