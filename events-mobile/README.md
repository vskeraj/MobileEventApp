# Events App Mobile

React Native Expo app for hosting events, managing attendance requests, accepting invite links, and tracking bookings. The app talks to the backend API through service modules and keeps screens/viewmodels separated by MVVM boundaries.

## Run

```bash
npm install
cp .env.example .env
npm run start
```

Set `EXPO_PUBLIC_API_BASE_URL` in `.env` to the backend URL reachable from your device. For Expo Go on a physical phone, use your computer's LAN IP, for example:

```text
EXPO_PUBLIC_API_BASE_URL=http://192.168.1.20:3000
```

Then open the app in Expo Go, an iOS simulator, an Android emulator, or web from the Expo dev server.

Seeded test login:

```text
host@example.com
Password123!
```

## Architecture

The app follows MVVM by module:

```text
src/
  app/navigation/        React Navigation, tabs, deep-link config
  common/                Shared API client, components, mappers, theme, store, utilities
  modules/
    auth/                models, services, viewmodels, views
    events/              models, services, viewmodels, views, components
    bookings/            models, services, viewmodels, views, components
    profile/             services, viewmodels, views
    notifications/       models, services, viewmodels
    invite/              models, services, viewmodels, views
    home/                viewmodels, views
```

Screens call viewmodel hooks. Viewmodels call services. Services call the shared API client in `src/common/api`.

## Implemented Flows

- Auth: login, register, forgot password, reset token verification, SecureStore-backed JWT restore.
- Home: greeting, stats, upcoming events, pending approvals, reminder preview.
- Events: hosted event list, create/edit event, manage details, generate/copy/share invite link, approve/reject attendees, delete event.
- Invite: route accepts an invite code and supports accept/decline with a login/register prompt when unauthenticated.
- Bookings: status filters for pending, approved, rejected, declined; approved booking details, cancel participation.
- Profile: user info, notification preference toggle, account settings section, logout.
- Notifications: register push token, attendee local reminders, and host send-event-reminder action.

## Deep Links

Prepared routes:

```text
app://invite/:code
https://your-domain.com/invite/:code
```

Invite codes come from the backend. Seeded or generated examples can be opened through the invite route:

```text
app://invite/<code>
https://your-domain.com/invite/<code>
```

## Backend Integration

The service files map backend DTOs into stable UI-facing models:

- `src/modules/auth/services/authService.ts`
- `src/modules/events/services/eventsService.ts`
- `src/modules/bookings/services/bookingsService.ts`
- `src/modules/invite/services/inviteService.ts`
- `src/modules/notifications/services/notificationService.ts`

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/forgot-password
POST /api/auth/reset-password
GET  /api/auth/me

GET    /api/events
GET    /api/events/hosted
POST   /api/events
GET    /api/events/:id
PATCH  /api/events/:id
DELETE /api/events/:id

POST /api/events/:id/invite
GET  /api/invites/:code
POST /api/invites/:code/accept
POST /api/invites/:code/decline

GET   /api/bookings
PATCH /api/bookings/:bookingId/cancel
GET   /api/events/:id/participants
PATCH /api/events/:id/participants/:bookingId/approve
PATCH /api/events/:id/participants/:bookingId/reject

POST /api/notifications/register-token
POST /api/notifications/send-event-reminder
```

Backend and local-device behavior:

- Event details consume nested `host` from `GET /api/events/:id` when present.
- Participant approval rows consume nested booking `user` from `GET /api/events/:id/participants`.
- Cancel participation uses `PATCH /api/bookings/:bookingId/cancel` and moves the booking to `declined`.
- Attendee reminders use Expo local notifications on the current device; they are not persisted by the backend.
- Host reminders use `/api/notifications/send-event-reminder`.
- Reset password sends `{ token, password }`.
