import {defineConfig} from "@playwright/test";

export default defineConfig({
    testDir: ".",
    workers: 1,
    fullyParallel: false,
    timeout: process.env.SMOKE_SLOWMO ? 90_000 : 30_000,
    retries: 0,
    reporter: process.env.CI ? [["list"], ["html", {open: "never"}]] : [["list"]],
    use: {
        baseURL: process.env.SMOKE_BASE_URL ?? "http://localhost:4200",
        channel: process.env.CI ? undefined : "msedge",
        viewport: {width: 1440, height: 900},
        launchOptions: {
            slowMo: process.env.SMOKE_SLOWMO ? Number(process.env.SMOKE_SLOWMO) : 0,
        },
        screenshot: "only-on-failure",
        trace: "retain-on-failure",
    },
    webServer: process.env.SMOKE_BASE_URL
        ? undefined
        : {
              command: "node ../dist/backend/index.js",
              url: "http://localhost:4200/api/tasklist",
              reuseExistingServer: !process.env.CI,
              timeout: 30_000,
          },
});
