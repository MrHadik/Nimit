# Nimit

A management dashboard for old-age homes, built with Next.js (Pages Router),
MongoDB/Mongoose, and MUI. It tracks elders, their medicines, an old-age-home
registry, accounting records (PECT), and a bookings calendar, and can export
medicine lists to PDF.

## Tech stack

- **Next.js 14** (Pages Router) + React 18
- **MongoDB** via **Mongoose**
- **MUI** (Material UI) + MUI X Data Grid / Date Pickers
- Cookie-based **JWT authentication** (httpOnly), bcrypt password hashing

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

| Variable      | Description                                              |
| ------------- | -------------------------------------------------------- |
| `MONGODB_URL` | MongoDB connection string (includes credentials)         |
| `JWT_SECRET`  | Long random string used to sign session cookies          |

Generate a strong `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Create the admin user

Authentication is backed by an `Admin` document in MongoDB. Seed (or update) the
first admin with the helper script — credentials are never stored in code:

```bash
MONGODB_URL="<your-mongodb-url>" node scripts/create-admin.js admin@example.com "a-strong-password"
```

### 4. Run

```bash
npm run dev      # start the dev server
npm run build    # production build
npm run start    # run the production build
npm run lint     # lint
```

## Authentication & security

- Login (`POST /api/auth/login`) verifies the email/password against the `Admin`
  collection (bcrypt) and sets an **httpOnly, SameSite=Lax** session cookie
  (JWT). `POST /api/auth/logout` clears it; `GET /api/auth/me` returns the
  current session.
- All data API routes (`/api/oldej`, `/api/oldejHome`, `/api/medicine`,
  `/api/pect`, `/api/pdf`) require a valid session via the `requireAuth`
  wrapper in `src/lib/auth.ts`. The bookings calendar is publicly **viewable**,
  so `GET /api/bookings` is open while `POST`/`DELETE` require a session.
- Request bodies are validated server-side (`src/lib/validation.ts`) and errors
  are returned as generic messages — raw error/stack objects are never sent to
  clients.

## Screenshots

![image](https://github.com/MrHadik/Nimit/assets/74814143/3b0bc7fe-f3aa-4b7f-93a5-ff89f40de46e)

![image](https://github.com/MrHadik/Nimit/assets/74814143/0f6415cf-e750-4698-b657-edf8d868ecd8)

![image](https://github.com/MrHadik/Nimit/assets/74814143/c89bb429-503a-479c-9024-be19db9bfc72)

![image](https://github.com/MrHadik/Nimit/assets/74814143/9627ba98-0e53-40de-bfd0-455ca837bf3f)

![image](https://github.com/MrHadik/Nimit/assets/74814143/96fc2b3c-f9e7-4bff-abab-477fe9518475)
