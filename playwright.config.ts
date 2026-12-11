import { defineConfig, devices } from "@playwright/test";

// End-to-end tests run against a production build in demo mode (no service keys), so they
// need no accounts. The real services are covered by the database and worker tests.
const PORT = 3322;
export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  // one worker: demo mode keeps one shared in-memory workspace, and tests check its credits
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PORT}`, trace: "off", locale: "ms-MY" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 240_000,
    reuseExistingServer: true,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "", R2_BUCKET: "", STRIPE_SECRET_KEY: "",
      TNG_QR_FILE: "bayar/contoh-qr.svg", TNG_PAY_NAME: "Contoh Penerima",
    },
  },
});
