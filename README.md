# Unfazed — Practice Management SaaS for Therapists in India

A full MERN scaffold implementing the **Unfazed** architecture and 7-module roadmap in a warm, editorial, human-crafted interface.

## Project Structure

```
unfazed/
├── unfazed-backend/   # Express + Mongoose + Socket.io + EntitlementService
└── unfazed-frontend/  # React (Vite) + Normal CSS (Sans-Serif) + TipTap + Recharts
```

## Key Architectural Highlights

1. **Centralized Entitlements (`entitlementService.js` + `useEntitlement.js`)**:
   - All tier limits, pricing, and feature flags live in `SubscriptionTierConfig` (MongoDB).
   - No route or UI component inspects tier strings directly — everything resolves via `canAccess(therapistId, featureKey)`.
2. **Private vs. Shared Clinical Notes Isolation (`noteController.js`)**:
   - Client-facing endpoint `GET /api/notes/client/:clientId/shared` enforces `{ type: 'shared' }` at both query and serializer levels.
3. **Isolated Third-Party Integrations**:
   - Razorpay (`config/razorpay.js`), GST-style PDF invoices (`invoiceService.js`), and WhatsApp/Email notifications (`notificationService.js`) are cleanly isolated behind service interfaces with graceful local/test fallbacks.

## Quick Start

### 1. Backend
```bash
cd unfazed-backend
npm install
npm run seed   # Optional when MongoDB is running: creates ananya@unfazed.in / unfazed123 (slug: dr-sharma)
npm run dev    # Runs on http://localhost:5000
```

### 2. Frontend
```bash
cd unfazed-frontend
npm install
npm run dev    # Runs on http://localhost:5173
```

> Even without MongoDB running locally, the frontend includes an **Interactive Sandbox** mode so you can explore `/`, `/dr-sharma`, `/portal`, `/dashboard`, `/dashboard/clients`, `/dashboard/notes`, and `/dashboard/analytics` right away.
