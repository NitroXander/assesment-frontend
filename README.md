# Meeting Room Booking Manager - Frontend

Next.js frontend for browsing meeting rooms and managing bookings.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env.local` file in the root of `assesment-frontend`:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:5177/
NEXT_PUBLIC_TIME_OUT_DURATION=30000
```

3. Run the dev server:

```bash
npm run dev
```

App will be available at `http://localhost:3000`.

## Environment Variables

- `NEXT_PUBLIC_BACKEND_URL` – Base URL of the `.NET` backend API (default: `http://localhost:5177/`).
- `NEXT_PUBLIC_TIME_OUT_DURATION` – Axios request timeout in milliseconds (default: `30000`).

## Authentication

- Uses cookie-based auth (`AssesmentAuth` HttpOnly cookie) set by the backend on `POST /api/Auth/login`.
- All API calls send cookies via `withCredentials: true`.
- On login, the user's email is saved in `localStorage` (`auth_user_email`).
- Protected routes (`/`, `/rooms`, `/bookings`) are guarded by both Next.js middleware (checks the `AssesmentAuth` cookie) and a client-side `AuthGuard` (checks `localStorage` email + `GET /api/Auth/me`).
- Logging out clears both the cookie (`POST /api/Auth/logout`) and `localStorage`, then redirects to `/login`.

### Default Login

- **Email:** `admin@assesment.lk`
- **Password:** `Assesment@1234`
