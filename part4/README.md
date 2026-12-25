# Blog List Backend (Full Stack Open - Part 4)

Express 5, MongoDB, and JWT authentication backend for the Blog List application.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and configure `MONGODB_URI`, `TEST_MONGODB_URI`, `PORT`, and `SECRET`.
3. Start the server:
   ```bash
   npm start
   ```

## Scripts

- `npm run dev` — run with `node --watch`
- `npm run start:test` — run with `NODE_ENV=test` (enables `/api/testing/reset`)
- `npm test` — run unit and API integration tests with `node --test`
- `npm run lint` — run ESLint
