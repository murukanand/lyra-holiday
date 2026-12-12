# LYRA HOLIDAY — MERN Stack Travel Agency & Booking Platform

> **Tagline:** *Explore the World, Create Memories.*

A complete full-stack MERN (MongoDB, Express.js, React.js, Node.js) travel agency management and booking platform featuring **three connected interfaces**—a luxury Public Website, a Customer Dashboard, and a role-protected Admin Console—powered by a single REST API and MongoDB database.

---

## Key Features

- **Two Completely Separate Login Systems**
  - **Admin Portal (`/admin/login`):** Strictly restricted to seeded administrators. Public admin registration is disabled.
  - **Customer Portal (`/login`, `/register`):** Registration with `bcrypt` hashing, JWT auth, profile management, and forgot/reset password flow.
- **Admin Travel Package Management**
  - Create, edit, upload multiple images (`JPG/PNG/WEBP`), set discounts, build day-wise itineraries, manage travel dates, publish/unpublish, and delete packages.
  - Published packages immediately appear on the public website; unpublished packages are hidden and blocked from new bookings.
- **Server-Side Pricing & Booking Security**
  - Booking totals are **always calculated and validated on the backend** from database package pricing (never trusting client-submitted prices).
  - Customers can only view and manage their own bookings.
- **Payment & Booking Lifecycle**
  - Cash, Bank Transfer, and Online payment intent submissions start as `Pending` and require authorized Admin/gateway verification before being marked `Paid`.
  - Admin booking status updates (`Pending`, `Confirmed`, `Rejected`, `Cancelled`, `Completed`) immediately sync to the customer dashboard.

---

## Project Structure

```text
lyra-holiday/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Auth, Package, Destination, Booking, Payment, User, Enquiry, Testimonial, Setting
│   ├── middleware/      # JWT protect, adminOnly, userOnly, multer image upload, error handling
│   ├── models/          # User, Package, Destination, Booking, Payment, Enquiry, Testimonial, Setting
│   ├── routes/          # Express REST API routes
│   ├── uploads/         # Uploaded & seeded travel imagery
│   ├── utils/           # JWT & unique Booking ID generators
│   ├── seedAdmin.js     # Idempotent admin + sample data seeder
│   └── server.js        # Express app entry point
├── frontend/
│   ├── src/
│   │   ├── admin/       # Admin login, dashboard & CRUD panels
│   │   ├── components/  # Reusable UI components & route guards
│   │   ├── context/     # Auth, Settings, and Toast providers
│   │   ├── hooks/       # useAuth hook
│   │   ├── layouts/     # PublicLayout, UserLayout, AdminLayout
│   │   ├── pages/       # Public pages, package explorer, details & booking flow
│   │   ├── services/    # Axios API client with separated admin/user token interceptors
│   │   ├── styles/      # Tailwind CSS theme & utilities
│   │   ├── user/        # Customer dashboard, bookings, payment & profile
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Installation & Setup

### Prerequisites
- Node.js `v18+` (tested on `v24.21.0`)
- MongoDB Server running locally on `mongodb://127.0.0.1:27017` (or MongoDB Atlas URI)

### 1. Configure & Run Backend

```bash
cd lyra-holiday/backend
npm install
```

Review `backend/.env` (created from `backend/.env.example`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/lyra_holiday
JWT_SECRET=lyra_holiday_super_secret_jwt_key_2026_change_in_prod
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@lyraholiday.com
ADMIN_PASSWORD=Admin@Lyra2026!
```

Seed the initial Admin account, destinations, travel packages, testimonials, and agency settings:
```bash
npm run seed
```

Start the backend API server:
```bash
npm run dev
```
Backend runs at `http://localhost:5000`.

### 2. Configure & Run Frontend

```bash
cd lyra-holiday/frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173` (proxying `/api` and `/uploads` to `http://localhost:5000`).

---

## Default Seeded Admin Credentials

- **Admin Login URL:** `http://localhost:5173/admin/login`
- **Email:** `admin@lyraholiday.com`
- **Password:** `Admin@Lyra2026!`

*(Change `ADMIN_PASSWORD` and `JWT_SECRET` in `.env` before deploying to production.)*

---

## Production Deployment Notes

1. **Database:** Provision MongoDB Atlas and set `MONGO_URI` in production environment variables.
2. **Backend Hosting (Render / Railway / VPS):**
   - Set `NODE_ENV=production`, strong `JWT_SECRET`, and `CLIENT_URL=https://your-frontend-domain.com`.
   - Start with `npm start` inside `backend/`.
   - Run `npm run seed` once via a one-off job/shell to initialize the admin user.
3. **Frontend Hosting (Vercel / Netlify):**
   - Run `npm run build` inside `frontend/` (output in `frontend/dist`).
   - Set `VITE_API_URL=https://your-api-domain.com/api` and `VITE_BACKEND_ORIGIN=https://your-api-domain.com`.
   - Configure SPA rewrite rules so all routes resolve to `index.html`.
