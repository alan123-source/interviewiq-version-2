import { defineConfig } from "@playwright/test"

// Deliberately separate from DATABASE_URL, so your own data is not touched
const database = process.env.E2E_DATABASE_URL
if (!database) {
  throw new Error("Set E2E_DATABASE_URL to an empty PostgreSQL database")
}

export default defineConfig({
  testDir: "./e2e",
  timeout: 120_000,
  expect: { timeout: 15_000 },
  forbidOnly: Boolean(process.env.CI),
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3000",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  // Servers are always started here: a running one might use the real Gemini
  webServer: [
    {
      command: "node e2e/fake-gemini.mjs",
      url: "http://127.0.0.1:8765",
      reuseExistingServer: false,
    },
    {
      command: "python -m alembic upgrade head && python -m uvicorn app.main:app --port 8000",
      cwd: "../backend",
      url: "http://localhost:8000/health/db",
      reuseExistingServer: false,
      env: {
        APP_ENV: "development",
        DATABASE_URL: database,
        SECRET_KEY: "e2e-only-secret-key-not-for-production-0123",
        GEMINI_API_KEY: "e2e-fake-key",
        GOOGLE_GEMINI_BASE_URL: "http://127.0.0.1:8765",
        AUTH_COOKIE_SECURE: "false",
        AUTH_COOKIE_SAMESITE: "lax",
        FRONTEND_ORIGINS: '["http://localhost:3000"]',
        NO_PROXY: "127.0.0.1,localhost",
      },
    },
    {
      command: "npm run build && npm run start -- -p 3000",
      url: "http://localhost:3000",
      reuseExistingServer: false,
      timeout: 240_000,
      env: { NEXT_PUBLIC_API_URL: "http://localhost:8000" },
    },
  ],
})
