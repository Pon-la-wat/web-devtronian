import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  webServer: {
    command: "npm run build && npm start",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: false,
    env: { PORT: "4173" },
    timeout: 120_000,
  },
  use: { baseURL: "http://127.0.0.1:4173" },
});
