# ⚙️ Lumière Grand — Backend Service API

Express.js RESTful API and Prisma ORM service for the **Lumière Grand** Luxury Heritage Hotel platform.

## 🚀 Key Stack
- **Runtime & Framework**: Node.js 22 & Express 4
- **Database & ORM**: PostgreSQL 16 & Prisma 6
- **Cryptography**: Hardware-backed AES-256-GCM NID encryption & SHA-256 fingerprinting
- **Validation**: Zod schema transformation and payload validation
- **Build Engine**: `tsup` & `tsc`

## 🛠️ Quick Start

```bash
# Install dependencies
pnpm install

# Copy environment variables template
cp .env.example .env

# Run Prisma migrations
pnpm prisma migrate dev

# Run development server
pnpm dev

# Build for production
pnpm build
```

## 📁 Key Backend Modules
- `src/app/modules/admin-dashboard` — System statistics (bookings, revenue, occupancy, guests, activity feed).
- `src/app/modules/admin-user` — Admin user directory querying, role toggles, and account status controls.
- `src/app/modules/identity` — Guest identity verification (AES-256-GCM NID encryption, SHA-256 fingerprints, dev bypass).
- `src/app/modules/phone-otp` — E.164 phone sanitization and SMS OTP verification.
- `src/app/modules/notification` — Transactional email outbox log auditor and retry engine.
