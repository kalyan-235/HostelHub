# HostelHub

HostelHub is a responsive MERN residence-operations app for students, wardens, administrators, and maintenance staff. It centralizes room and bed allocation, maintenance workflows, leave approvals, dining menus, fee tracking, attendance, and announcements.

## Requirements

- Node.js 20.19+ or 22+ and npm (Vite does not support Node 21)
- MongoDB Atlas or a MongoDB replica set/sharded cluster (room assignments require transactions)

## Local setup

1. Install dependencies for each application:

   ```powershell
   Set-Location backend
   npm install
   Set-Location ..\frontend
   npm install
   Set-Location ..\backend
   ```

2. Configure `backend\.env` with `MONGODB_URI` and a random `JWT_SECRET` of at least 32 characters. The API and seed script use this MongoDB URI; if it is not set, they use `mongodb://127.0.0.1:27017/hostelhub`. Environment variables already set in the shell take precedence. `PORT` and `CLIENT_ORIGIN` default to `5000` and `http://localhost:5173`.

3. If upgrading an existing installation, stop **all** backend instances and back up the database. From `backend`, run the room-assignment migration once:

   ```powershell
   npm run migrate:rooms
   ```

   The migration preserves resident records and removes the former unique residents index. Assignment uniqueness is now enforced by the updated transactional API, so every backend instance must be upgraded before restarting. Do not write room assignments directly to MongoDB.

4. Optionally, from the `backend` directory, load the demo data into an **empty development database**:

   ```powershell
   npm run seed
   ```

   The seed command refuses to run in production or when the database already contains users; it never clears existing data.

5. Start the API from `backend`:

   ```powershell
   npm run dev
   ```

   In another terminal, start the frontend from `frontend`:

   ```powershell
   npm run dev
   ```

   Open `http://localhost:5173`. If port 5173 is occupied, stop the other process using it and restart Vite. The API listens on port 5000 by default. If you change the API `PORT`, set `API_PROXY_TARGET` in the frontend terminal (for example, `$env:API_PROXY_TARGET = 'http://localhost:5001'`) before starting Vite.

For production, set `NODE_ENV=production`, use a secure `JWT_SECRET`, build the client with `npm run build`, then run `npm start`. The Express server serves `frontend/dist` when that build exists.

## Project structure

- `backend/config`: environment configuration
- `backend/controllers`: API request handlers
- `backend/middleware`: authentication, authorization, and error handling
- `backend/models`: MongoDB models
- `backend/routes`: API routes
- `frontend/src/pages`: application pages
- `frontend/src/components`: reusable interface components
- `frontend/src/config`, `services`, and `utils`: navigation, API access, and shared helpers

## Demo accounts

All demo accounts use the password `HostelHub!2026`.

| Role | Email |
| --- | --- |
| Student | `ava@student.hostelhub.test` |
| Warden | `warden@hostelhub.test` |
| Administrator | `admin@hostelhub.test` |
| Maintenance staff | `staff@hostelhub.test` |

Students can also create their own account from the sign-in page. Public registration always creates a student account; it cannot grant staff or management privileges.

## Roles and workflows

- **Students** can view their assigned room and roommates, submit and track maintenance tickets and leave requests, review the dining menu and their fee records, read relevant announcements, and see their attendance history.
- **Wardens and administrators** can create rooms, automatically allocate unassigned students to available beds, make manual assignments, review leave requests, assign maintenance staff, update fee statuses, publish menus and announcements, record attendance, and view residence-wide occupancy and records.
- **Administrators** can additionally move an assigned student to another room with an available bed. Wardens cannot move assigned students.
- **Maintenance staff** can view and update maintenance requests and read staff-facing or campus-wide announcements. Student fees, attendance, room assignments, and leave records are not exposed to this role.

Successful changes publish a lightweight server-sent event so open dashboards refresh promptly. A periodic refresh provides a fallback if the event stream is unavailable.

## API outline

All endpoints are under `/api`. Authenticated requests use an HTTP-only session cookie.

| Endpoint | Purpose |
| --- | --- |
| `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` | Student registration and session |
| `GET /data`, `GET /events`, `GET /health` | Role-filtered dashboard data, updates, and health |
| `GET/POST /rooms`, `POST /rooms/allocate`, `POST /rooms/:id/assign`, `POST /rooms/:id/transfer` | Room setup, capacity-checked allocation, and admin-only transfers |
| `POST /tickets`, `PATCH /tickets/:id` | Maintenance requests, status, and staff assignment |
| `POST /leaves`, `PATCH /leaves/:id/review` | Leave requests and approval workflow |
| `POST /menu` | Create or update a meal slot |
| `POST /fees`, `PATCH /fees/:id/status` | Fee records and payment status |
| `POST /announcements` | Residence announcements |
| `POST /attendance` | Daily student attendance (one record per student and date) |

Request bodies are validated, role checks are enforced server-side, and authentication cookies are HTTP-only. The API applies Helmet security headers, restricted credentialed CORS, authentication rate limiting, bounded JSON request bodies, and consistent validation/error responses.

## Commands

From the `backend` directory:

```powershell
npm run dev       # API in development
npm run check     # Node syntax checks for the API
npm run build     # Production frontend build
npm test          # API regression tests (no database required)
npm run migrate:rooms # One-time migration with all backend instances stopped
npm run seed      # Load demo records into an empty development database
```
