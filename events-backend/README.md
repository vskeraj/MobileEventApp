# events-app-backend

Node.js, Express, PostgreSQL, Prisma, JWT, and Expo Push API backend for the React Native Expo event management app.

## Setup

Recommended local setup uses Docker for PostgreSQL and runs the Node API on your machine:

```bash
npm install
cp .env.example .env
npm run docker:db:up
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

The API runs on `http://localhost:3000` by default.

The default `.env.example` database URL matches the PostgreSQL container in `docker-compose.yml`.

You can also run the setup flow as one command:

```bash
npm run setup:local
npm run dev
```

The app does not use mock or in-memory persistence.

## Docker

Start PostgreSQL:

```bash
npm run docker:db:up
```

Stop PostgreSQL:

```bash
npm run docker:db:down
```

Reset PostgreSQL data:

```bash
npm run docker:db:reset
```

View PostgreSQL logs:

```bash
npm run docker:db:logs
```

Optional full container run for the API and database:

```bash
npm run docker:api:up
```

For Expo development, prefer running only the database in Docker and the API locally with `npm run dev`, because your mobile app can then call your machine's LAN IP and port `3000`.

## Scripts

- `npm run dev` starts the API in watch mode.
- `npm run build` compiles TypeScript into `dist`.
- `npm start` runs the compiled API.
- `npm test` runs the Vitest suite.
- `npm run db:generate` generates Prisma Client.
- `npm run db:migrate` runs Prisma migrations locally.
- `npm run db:migrate:deploy` applies migrations without creating new ones.
- `npm run db:seed` creates demo users, events, and bookings.
- `npm run db:studio` opens Prisma Studio.
- `npm run docker:db:up` starts PostgreSQL in Docker.
- `npm run docker:db:down` stops Docker services.
- `npm run docker:db:reset` removes Docker services and the database volume.
- `npm run setup:local` installs dependencies, starts PostgreSQL, migrates, and seeds.

## Response Shape

Success:

```json
{
  "success": true,
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Human readable error"
}
```

## Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `GET /api/auth/me`

Forgot password uses a 6-digit numeric reset code and always returns the same generic response so callers cannot discover whether an email address is registered. The backend stores only a SHA-256 hash of the code, the code expires after 10 minutes, and it can be used once. When SMTP is configured, the API emails the code to the user. When `SMTP_HOST` is empty, the API logs the reset code to the server console for local development.

Production password reset email requires:

```env
SMTP_HOST="smtp.your-provider.com"
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER="your-smtp-username"
SMTP_PASS="your-smtp-password"
SMTP_FROM="Events App <no-reply@your-domain.com>"
```

Use `SMTP_SECURE=true` only when your SMTP provider requires implicit TLS, commonly on port `465`. Keep `SMTP_HOST` empty only for local development, where reset codes are printed to the API console instead of being emailed.

Gmail SMTP example using an App Password:

```env
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER="your-gmail-address@gmail.com"
SMTP_PASS="your-16-character-google-app-password"
SMTP_FROM="Events App <your-gmail-address@gmail.com>"
```

For Gmail, enable 2-Step Verification on the Google account, create an App Password, and use that App Password as `SMTP_PASS`. Do not use your normal Google account password. After restarting the API, startup logs should say either `[email] SMTP enabled...` or `[email] SMTP not configured...`. To test real email delivery, call `POST /api/auth/forgot-password` with a registered user's email address and check that inbox for the 6-digit reset code.

### Events

- `GET /api/events`
- `GET /api/events/hosted`
- `POST /api/events`
- `GET /api/events/:id`
- `PATCH /api/events/:id`
- `DELETE /api/events/:id`

`GET /api/events` and `GET /api/events/hosted` both return events hosted by the logged-in user.

`GET /api/events/:id` returns `hostId` and, when available, nested host identity:

```json
{
  "success": true,
  "data": {
    "id": "event_id",
    "title": "Launch Party",
    "date": "2026-07-15",
    "time": "18:30",
    "location": "Pristina",
    "hostId": "host_user_id",
    "host": {
      "id": "host_user_id",
      "name": "Demo Host",
      "email": "host@example.com"
    }
  }
}
```

### Invites

- `POST /api/events/:id/invite`
- `GET /api/invites/:code`
- `POST /api/invites/:code/accept`
- `POST /api/invites/:code/decline`

Invite links use:

```text
https://your-domain.com/invite/:code
```

Set `APP_BASE_URL` to your deployed backend/web domain.

### Bookings / Participations

- `GET /api/bookings`
- `PATCH /api/bookings/:bookingId/cancel`
- `GET /api/events/:id/participants`
- `PATCH /api/events/:id/participants/:bookingId/approve`
- `PATCH /api/events/:id/participants/:bookingId/reject`

Accepting an invite creates a booking with `pending` status. Hosts approve or reject bookings before attendees are fully accepted.

Canceling a booking preserves the booking row and changes its status to `declined`.

Participant lists include attendee identity:

```json
{
  "success": true,
  "data": [
    {
      "id": "booking_id",
      "userId": "user_id",
      "status": "pending",
      "user": {
        "id": "user_id",
        "name": "Jane Doe",
        "email": "jane@example.com"
      }
    }
  ]
}
```

### Notifications

- `POST /api/notifications/register-token`
- `POST /api/notifications/send-event-reminder`

Register Expo push tokens per logged-in user. Event reminders can be sent by the event host to approved participants with saved Expo tokens.

When the host requests an event reminder, the backend stores one reminder for that event and schedules it for the event's configured `date` + `time`. A background scheduler checks once per minute and sends due reminders to approved participants only. If the event start time is already due or in the past when the host requests the reminder, the backend sends it immediately.

Attendee-owned personal reminders should still be scheduled in the Expo app with local notifications. The backend handles host-triggered event-start reminders only.

## Demo Seed

After `npm run db:seed`, these users exist:

- `host@example.com`
- `attendee@example.com`
- `friend@example.com`

Password for all demo users:

```text
Password123!
```
