# NotifiEd — Smart Academic Information System

NotifiEd is a web-based platform to simplify academic communication between faculty, students, and administrators. Faculty can upload and update syllabi, admins manage holidays, and students receive instant notifications for changes.

## Key features
- Faculty: upload and update syllabi (file or rich text).
- Students: receive instant notifications when syllabi or holiday information changes; view notification history.
- Admin: create and manage holidays and global announcements.
- Role-based access: Admin, Faculty, Student.
- Real-time updates: notifications pushed to clients when relevant data changes (planned).

## Tech stack
- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express + TypeScript
- ORM/DB: Drizzle ORM (drizzle-kit)
- Realtime: WebSockets (project includes `ws`) or server-sent events (TBD)
- Auth: Passport (local) or JWT (recommended)

This repository contains the NotifiEd application. The existing JavaScript/TypeScript fullstack app is located in the `CampusCompass/` folder; the Python FastAPI backend scaffold is under `backend/app/`.

Important files/folders
- `CampusCompass/client/` — React app and UI components
- `CampusCompass/server/` — Express server, routes, DB access
- `CampusCompass/shared/schema.ts` — canonical DB schema (update this when adjusting the data model)
- `CampusCompass/package.json` — scripts and dependencies

Minimal data model (suggested)
- User
  - id (uuid)
  - name
  - email
  - password_hash
  - role ("admin" | "faculty" | "student")
  - created_at

- Syllabus
  - id
  - title
  - description
  - file_url (optional)
  - faculty_id -> User.id
  - course_id (optional)
  - updated_at

- Notification
  - id
  - user_id (recipient) OR topic (for group notifications)
  - type (syllabus_update | holiday | announcement)
  - message
  - metadata (json)
  - read (boolean)
  - created_at

- Holiday
  - id
  - title
  - date (ISO date)
  - description
  - created_by (admin user id)

Contract (inputs/outputs & success criteria)
- Inputs: API requests (authenticated) for CRUD on syllabi, holidays, and notification queries.
- Outputs: JSON responses and real-time notification messages pushed to connected clients.
- Error modes: validation errors (400), auth/permission (401/403), server/db errors (500).

Edge cases to handle
- Large file uploads (chunking / size limits).
- Offline or disconnected clients (store notifications and sync on reconnect).
- Role escalation attempts (strict server-side RBAC).
- Time zone handling for holiday dates.

Run locally (development)
1. Prerequisites: Node.js 18+ and a Postgres or compatible database for production features. For simple local dev you can stub DB or use a local Postgres.
2. From the `CampusCompass` folder install dependencies:

```powershell
cd CampusCompass
npm install
```

3. Create a simple `.env` file or set environment variables. Example `.env` contents:

```
DATABASE_URL=postgres://user:pass@localhost:5432/dbname
SESSION_SECRET=replace-with-secure-secret
# Optionally: PORT, NODE_ENV
```

4. Run in development mode (this runs the server and serves the client app via Vite):

```powershell
npm run dev
```

Build and run production bundle

```powershell
# from CampusCompass
npm run build
npm run start
```

Database migrations
- Drizzle is configured; to push schema changes run:

```powershell
npm run db:push
```

Next steps (recommended)
1. Design and finalize the DB schema in `CampusCompass/shared/schema.ts` and push migrations.
2. Implement authentication (JWT or Passport sessions) and role-based guards on server routes.
3. Implement endpoints in `CampusCompass/server/routes.ts` for syllabi, notifications, and holidays.
4. Add real-time notification delivery (WebSocket server + client subscription). Integrate with `NotificationBell` component.
5. Add unit and integration tests for server and client.

If you'd like, I can:
- scaffold the DB schema and add Drizzle models and a migration
- implement the core API routes and controllers
- wire up real-time notifications and a simple client demo

Role-based access (FastAPI backend)
- `faculty` — can create syllabi and send notifications
- `admin` — can create holidays and manage global settings
- `student` — can view syllabi, holidays, and receive notifications

Example flow
1. Register a faculty user and obtain a token:

```powershell
curl -X POST "http://localhost:8000/api/register" -H "Content-Type: application/json" -d '{ "name":"Alice", "email":"alice@example.com", "password":"secret", "role":"faculty" }'

curl -X POST "http://localhost:8000/api/token" -H "Content-Type: application/x-www-form-urlencoded" -d "username=alice@example.com&password=secret"
```

2. Use the returned token to call a protected endpoint (create syllabus):

```powershell
curl -X POST "http://localhost:8000/api/syllabi" -H "Content-Type: application/json" -H "Authorization: Bearer <TOKEN>" -d '{ "title":"Intro to AI", "description":"Syllabus v1" }'
```

Contact
- If you want me to continue, tell me which next task from the plan you want prioritized (schema, auth, realtime, UI pages, or tests) and I'll start implementing it.

---
README generated and includes run instructions based on `CampusCompass/package.json` scripts.

WebSocket support (FastAPI)
---------------------------
The FastAPI backend exposes a WebSocket endpoint at `/ws` that expects a `token` query parameter (JWT). The server validates the token and associates the socket with the user id. Notifications created through `/api/notifications` will be broadcast to the intended recipient(s) or to all connected clients.

Simple browser client example:

```html
<script>
  const token = "<JWT_TOKEN>";
  const ws = new WebSocket(`ws://localhost:8000/ws?token=${token}`);

  ws.onopen = () => console.log('connected');
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    console.log('ws message', msg);
    // handle notifications (msg.type === 'notification')
  };

  ws.onclose = () => console.log('closed');
</script>
```

