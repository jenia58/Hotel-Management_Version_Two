<div align="center">

  # ✨ Lumière Grand
  ### Enterprise Luxury Heritage Hotel Management & Verification Platform

  <p align="center">
    A production-grade full-stack luxury hospitality platform featuring guest room reservations, real-time availability search, E.164 SMS phone verification, AES-256-GCM NID identity verification, and a comprehensive administrative management dashboard.
  </p>

  <p align="center">
    <a href="https://nextjs.org"><img src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js" alt="Next.js 15" /></a>
    <a href="https://typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-5.x-blue?style=for-the-badge&logo=typescript" alt="TypeScript" /></a>
    <a href="https://expressjs.com"><img src="https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express" alt="Express" /></a>
    <a href="https://postgresql.org"><img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql" alt="PostgreSQL" /></a>
    <a href="https://prisma.io"><img src="https://img.shields.io/badge/Prisma-6.x-2D3748?style=for-the-badge&logo=prisma" alt="Prisma" /></a>
    <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License" /></a>
  </p>

  <p align="center">
    <a href="http://localhost:3000"><b>🌐 Explore Live Storefront</b></a> •
    <a href="http://localhost:5000/api/v1"><b>⚙️ API Endpoint Specs</b></a> •
    <a href="http://localhost:3000/admin/dashboard"><b>🛡️ Admin Control Portal</b></a>
  </p>

</div>

---

## 🖼️ Project Preview

| Storefront Hero & Booking Engine | Luxury Rooms & Suites Collection |
| :---: | :---: |
| ![Storefront Preview](./frontend/public/preview-storefront.png) | ![Rooms Preview](./frontend/public/preview-rooms.png) |

| Admin Dashboard Analytics & Feed | User Directory & Compliance Portal |
| :---: | :---: |
| ![Admin Dashboard Preview](./frontend/public/preview-admin-dashboard.png) | ![User Directory Preview](./frontend/public/preview-admin-users.png) |

---

## 📌 Project Overview

**Lumière Grand** is a high-performance, full-stack web platform built for high-end boutique luxury hotels and heritage resorts. It balances a visually captivating, dark-luxury guest storefront with an enterprise-grade backend infrastructure.

### The Problem
Traditional hospitality engines often suffer from:
- Cluttered, dated user interfaces that degrade brand prestige.
- Fragile guest identity verification leading to fraudulent bookings or unverified contact data.
- Poor separation of concerns between guest-facing reservation flows and internal hotel operations.

### The Solution
Lumière Grand solves these challenges by combining:
- **A modern, responsive Next.js App Router storefront** with dark glassmorphism, dynamic date search, and smooth animations.
- **Strict identity verification controls**, including automated E.164 phone sanitization & OTP verification, along with AES-256-GCM encrypted National ID (NID) verification.
- **A robust Express & PostgreSQL backend** driven by Prisma ORM, strict Zod validation, decoupled service architecture, and asynchronous email outbox logging.

---

## 💎 Core Value / Why This Project Matters

Beyond standard CRUD operations, **Lumière Grand** addresses real-world enterprise engineering demands:

- **🔐 Zero-Trust Identity Pipeline**: Integrates dual-layer identity verification. Phone numbers are sanitized to E.164 format and validated via OTP, while National IDs (NID) are encrypted using AES-256-GCM with SHA-256 fingerprinting to prevent duplicate identity fraud.
- **⚡ High-Concurrency Booking Security**: Implements transactional date overlap validation to eliminate double-booking risks across concurrent guest sessions.
- **🛡️ Dynamic Role-Based Access Control (RBAC)**: Enforces strict session guards across frontend routes and backend middleware (`requireAuth`, `requireActiveUser`, `requireRole("ADMIN")`).
- **📧 Resilience & Outbox Auditing**: Email notifications (booking confirmations, cancellations, OTPs) are tracked via a dedicated transactional outbox table (`EmailLog`) supporting status tracking, attempt metrics, and retry execution.

---

## 🛠️ Tech Stack

| Category | Technology | Role & Usage Rationale |
| :--- | :--- | :--- |
| **Frontend Core** | Next.js 15 (App Router) | Server-side rendering (SSR), static generation, file-based routing, and optimized page loads. |
| **Frontend Logic** | React 19 & TypeScript | Strict type safety, custom hooks, and modular UI components. |
| **Styling & UI** | Vanilla CSS & Tailwind CSS v4 | Custom luxury glassmorphism tokens, CSS-first design system, and dark theme palette. |
| **Icons & Media** | Phosphor React & Local WebP | High-performance SVG icons and optimized local WebP photography. |
| **Backend API** | Node.js & Express 4 | RESTful API routing, middleware execution pipelines, and modular service controllers. |
| **Database & ORM** | PostgreSQL 16 & Prisma 6 | Relational schema integrity, type-safe query building, and automated migrations. |
| **Authentication** | Better Auth | Session management, OAuth state, role payload handling, and client session hooks. |
| **Cryptography** | Node Crypto (AES-256-GCM) | Hardware-backed encryption for sensitive guest identification documents. |
| **Validation** | Zod | End-to-end payload validation for API inputs, route params, and environment variables. |

---

## 🏗️ System Architecture & Workflow

The platform follows a clean, decoupled **Client-Server Architecture** with strict modular isolation:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                   │
│   Next.js 15 App Router (SSR & Client Components)                           │
│   ├── Storefront Pages (/rooms, /about, /gallery, /account/setup)           │
│   └── Admin Portal (/admin/dashboard, /admin/rooms, /admin/users)           │
└────────────────────────────────────┬────────────────────────────────────────┘
                                     │ HTTP / REST API (JSON)
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                               API LAYER                                     │
│   Express Router Middleware & Zod Validation                                │
│   ├── Auth Guard (requireAuth, requireRole("ADMIN"))                        │
│   └── Global Error Handler (catchAsync, AppError)                           │
└────────────────────────────────────┬────────────────────────────────────────┘
                                     │ Type-safe Service Invocations
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            BUSINESS LOGIC LAYER                             │
│   Modular Controllers & Services                                            │
│   ├── Identity & Crypto Service (AES-256-GCM NID Encryption)                │
│   ├── Booking Engine & Date Availability Calculator                         │
│   └── Admin Analytics & User Directory Service                              │
└────────────────────────────────────┬────────────────────────────────────────┘
                                     │ Prisma Client (SQL)
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              DATA LAYER                                     │
│   PostgreSQL Relational Database                                            │
│   (User, Account, Room, Booking, Payment, Refund, EmailLog)                 │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🌐 API Endpoints & Data Flow

### 🔑 Authentication & Identity APIs
| Method | Route | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/users/me/phone/send-otp` | Auth User | Generate and dispatch phone verification OTP code. |
| `POST` | `/api/v1/users/me/phone/verify-otp` | Auth User | Verify E.164 phone OTP code and mark phone as verified. |
| `POST` | `/api/v1/users/me/identity/verify-nid` | Auth User | Submit NID number; encrypts via AES-256-GCM & stores fingerprint. |
| `POST` | `/api/v1/users/me/identity/bypass` | Dev/Test | Dev-mode one-click identity bypass for automated testing. |

### 🏨 Public Room & Availability APIs
| Method | Route | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/rooms` | Public | List published rooms with date availability & guest filters. |
| `GET` | `/api/v1/rooms/:id` | Public | Fetch detailed room specs, amenity list, and availability calendar. |

### 📅 Booking & Reservation APIs
| Method | Route | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/bookings` | Active User | Create new room booking reservation request. |
| `GET` | `/api/v1/bookings/me` | Auth User | List current user's booking history and reservation statuses. |
| `POST` | `/api/v1/bookings/:id/cancel` | Auth User | Request booking cancellation and trigger refund calculations. |

### 🛡️ Admin Portal APIs
| Method | Route | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/admin/dashboard/stats` | Admin | Aggregate system metrics (bookings, revenue, occupancy, guests, activity feed). |
| `GET` | `/api/v1/admin/users` | Admin | Query paginated user directory with search and role/status filters. |
| `PATCH` | `/api/v1/admin/users/:id` | Admin | Promote/demote user roles (`USER` / `ADMIN`) or toggle account status (`ACTIVE` / `SUSPENDED`). |
| `GET` | `/api/v1/admin/rooms` | Admin | Admin CRUD access to hotel room inventory. |
| `GET` | `/api/v1/admin/email-logs` | Admin | Audit transactional outbox logs and retry failed email deliveries. |

---

## ⭐ Key Features

### 🎨 User Experience & Aesthetics
- **Dark Luxury Palette**: Tailored `#0F0F0F` charcoal headers, gold accents, and subtle micro-animations.
- **Dynamic Date Search**: Interactive date range picker and capacity selectors for instant availability filtering.
- **Fully Responsive**: Mobile-first layouts with smooth drawer menus, responsive grids (`sm:grid-cols-2 lg:grid-cols-3`), and touch-optimized components.

### 🛡️ Security & Compliance
- **AES-256-GCM Encryption**: Secure encryption for National ID numbers prior to database storage.
- **SHA-256 Fingerprinting**: Unique identity hashes to prevent multiple accounts using duplicate government IDs.
- **E.164 Phone Sanitization**: Auto-strips spaces, hyphens, and formatting before validation.

### 📊 Admin Operations
- **Overview Analytics**: Real-time counters for Total Bookings, Revenue, Occupancy Rate, and Registered Guests.
- **User Directory**: Full account search, verification status indicators (`✓ Phone`, `🛡️ NID`), and status controls.
- **Outbox Feed & Notifications**: Bell popover header with live outbox logs and unread notification counter.

---

## 💻 Installation & Local Setup

### Prerequisites
- **Node.js** >= v20.x
- **pnpm** >= 9.x
- **PostgreSQL** >= 16.x

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/Hotel-Management_Version_Two.git
cd Hotel-Management_Version_Two
```

### 2. Backend Setup
```bash
cd backend
pnpm install

# Copy environment template
cp .env.example .env

# Run Prisma Database Migrations
pnpm prisma migrate dev

# Seed Initial Room & Admin Data (optional)
pnpm prisma db seed

# Start Backend Dev Server (Port 5000)
pnpm dev
```

### 3. Frontend Setup
```bash
cd ../frontend
pnpm install

# Copy environment template
cp .env.example .env.local

# Start Frontend Dev Server (Port 3000)
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the storefront application.

---

## 🔑 Environment Variables

### Backend (`backend/.env`)
| Variable | Purpose | Example Value |
| :--- | :--- | :--- |
| `PORT` | Backend HTTP server port | `5000` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/hotel_db` |
| `BETTER_AUTH_SECRET` | Secret key for session encryption | `your-super-secret-key-32-chars` |
| `BETTER_AUTH_URL` | Base URL of backend auth service | `http://localhost:5000` |
| `FRONTEND_URL` | Allowed CORS origin for frontend | `http://localhost:3000` |
| `DEV_FALLBACK_NID_KEY` | Hex key for AES-256 NID encryption (dev) | `0123456789abcdef0123456789abcdef...` |

### Frontend (`frontend/.env.local`)
| Variable | Purpose | Example Value |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Base API endpoint for backend communication | `http://localhost:5000/api/v1` |
| `NEXT_PUBLIC_APP_URL` | Base URL of frontend application | `http://localhost:3000` |

---

## 📁 Project Folder Structure

```bash
Hotel-Management_Version_Two/
 ┣ 📂 backend/                     # Express & Prisma Backend Service
 ┃ ┣ 📂 prisma/                    # Schema models and migration files
 ┃ ┃ ┣ 📂 schema/                  # Modular Prisma schemas (user, room, booking, etc.)
 ┃ ┃ ┗ 📜 schema.prisma            # Combined main schema entry
 ┃ ┣ 📂 src/
 ┃ ┃ ┣ 📂 app/
 ┃ ┃ ┃ ┣ 📂 config/               # Prisma client and environment configuration
 ┃ ┃ ┃ ┣ 📂 errors/               # Custom AppError and global error handlers
 ┃ ┃ ┃ ┣ 📂 middlewares/          # Auth guards, active user & role check middlewares
 ┃ ┃ ┃ ┣ 📂 modules/              # Feature modules (user, room, booking, identity, admin)
 ┃ ┃ ┃ ┗ 📂 router/               # Express API v1 route registry
 ┃ ┃ ┗ 📜 server.ts               # HTTP server entry point
 ┃ ┗ 📜 package.json
 ┃
 ┣ 📂 frontend/                    # Next.js 15 App Router Frontend
 ┃ ┣ 📂 public/                    # Local WebP image assets and favicon
 ┃ ┣ 📂 src/
 ┃ ┃ ┣ 📂 app/
 ┃ ┃ ┃ ┣ 📂 (auth)/               # Login, register, forgot-password routes
 ┃ ┃ ┃ ┣ 📂 (customer)/           # Account setup and guest booking history routes
 ┃ ┃ ┃ ┣ 📂 (storefront)/         # Public landing, rooms, gallery, about, contact pages
 ┃ ┃ ┃ ┗ 📂 admin/                # Admin overview, user directory, rooms, bookings
 ┃ ┃ ┣ 📂 components/
 ┃ ┃ ┃ ┣ 📂 admin/                # Admin header, sidebar, notification popover
 ┃ ┃ ┃ ┣ 📂 rooms/                # Availability search bar, RoomCard component
 ┃ ┃ ┃ ┗ 📂 storefront/           # Solid dark Navbar, Footer, Lightbox, Marquee
 ┃ ┃ ┣ 📂 lib/                    # Better Auth client and browser API fetcher
 ┃ ┃ ┗ 📂 types/                  # TypeScript interface definitions
 ┃ ┗ 📜 package.json
 ┃
 ┗ 📜 README.md                    # Master Project Documentation
```

---

<div align="center">

Designed & Developed with precision for **Lumière Grand**. Released under the [MIT License](LICENSE).

</div>
