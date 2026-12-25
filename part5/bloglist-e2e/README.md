# Blog List E2E Tests (Full Stack Open - Part 5)

Playwright end-to-end test suite for the Blog List application.

## Running Tests

1. Start the Part 4 backend in test mode (`npm run start:test` on port 3003).
2. Start the Part 5 frontend (`npm run dev` on port 5173).
3. Install dependencies and run tests:
   ```bash
   npm install
   npx playwright install chromium
   npm test
   ```
