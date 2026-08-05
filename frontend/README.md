# 🎨 Lumière Grand — Frontend Application

Next.js 15 App Router frontend application for the **Lumière Grand** Luxury Heritage Hotel platform.

## 🚀 Key Stack
- **Framework**: Next.js 15 (App Router) & React 19
- **Styling**: Tailwind CSS v4 & Vanilla CSS custom luxury glassmorphism tokens
- **Icons**: Phosphor React icons
- **State & Auth**: Better Auth Client React integration
- **Build & Quality**: Strict TypeScript (`tsc --noEmit`)

## 🛠️ Quick Start

```bash
# Install dependencies
pnpm install

# Copy environment variables template
cp .env.example .env.local

# Run development server
pnpm dev

# Type check
pnpm typecheck

# Production build
pnpm build
```

## 📁 Key Frontend Structure
- `src/app/(storefront)` — Guest facing public pages (Home, Rooms, Gallery, About, Contact).
- `src/app/(customer)` — Guest account setup, phone OTP, NID identity verification, and booking history.
- `src/app/admin` — Administrative control panel (Overview, Rooms, Bookings, Users, Email Outbox Logs).
- `src/components/admin` — Admin header, responsive sidebar drawer, and interactive notification popover.
- `src/components/storefront` — Solid dark Navbar, Footer, Lightbox, Marquee, and dynamic icons.
