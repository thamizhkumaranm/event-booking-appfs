# Event Booking App

A small full-stack event booking application built with React, Express.js, and PostgreSQL. Visitors can browse events, while authenticated users can book tickets and view their own bookings.

## Main features

- Public event list and event details
- User signup and login
- Password hashing with bcrypt
- JWT-protected booking routes
- Ticket-capacity validation
- Duplicate-booking prevention
- User-specific bookings dashboard
- Loading, error, success, and empty states
- Responsive navigation, cards, and forms

## Technology

- Frontend: React, React Router, Vite, CSS
- Backend: Node.js, Express.js
- Database: PostgreSQL
- Authentication: bcrypt and JSON Web Tokens

## Project structure

```text
event-booking-fs/
|-- frontend/   React application
|-- backend/    Express API
|-- db/         PostgreSQL schema and seed data
`-- README.md
```

## Local setup

### 1. Create the database

Run from the project root in CMD:

```cmd
psql -U postgres -c "CREATE DATABASE event_booking;"
psql -U postgres -d event_booking -f db\schema.sql
psql -U postgres -d event_booking -f db\seed.sql
```

### 2. Configure and run the backend

```cmd
cd backend
npm install
copy .env.example .env
```

Update `backend\.env` with your PostgreSQL password and a private JWT secret:

```env
PORT=3000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/event_booking
JWT_SECRET=YOUR_PRIVATE_SECRET
```

Start the API:

```cmd
npm run dev
```

The backend runs at `http://localhost:3000`.

### 3. Run the frontend

Open another CMD window:

```cmd
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## API routes

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Check API status |
| GET | `/api/events` | Public | Get all events |
| GET | `/api/events/:id` | Public | Get one event |
| POST | `/api/auth/signup` | Public | Create an account |
| POST | `/api/auth/login` | Public | Log in and receive a token |
| POST | `/api/bookings` | Protected | Book tickets |
| GET | `/api/bookings/me` | Protected | Get the current user's bookings |

## Demo checklist

1. Open the event list.
2. View one event's details.
3. Create a new account.
4. Log in with the new account.
5. Book tickets for an event.
6. Open My Bookings and confirm the booking appears.
7. Log out and confirm My Bookings redirects to Login.
8. Try an incorrect password and confirm the error message.

## Validation tested

- Missing authentication returns `401`.
- Invalid login returns `401`.
- Unknown events return `404`.
- Duplicate bookings return `409`.
- Ticket counts must be positive whole numbers.
- Users can only read their own bookings.

## Known limitations

- No admin dashboard or event CRUD interface
- No booking update or cancellation
- No payments or real email delivery
- Events are added through `db\seed.sql`
- JWT is stored in browser local storage for this course project
- The project is configured for local development and is not deployed

## Useful commands

Frontend checks:

```cmd
cd frontend
npm run lint
npm run build
```

Backend syntax check:

```cmd
cd backend
node --check server.js
```
