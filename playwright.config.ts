import { defineConfig, devices } from "@playwright/test"

const PORT = 3123
const BASE_URL = `http://127.0.0.1:${PORT}`
const allBrowsers = process.env.PLAYWRIGHT_ALL_BROWSERS === "1"
const chromeChannel = process.env.CI ? {} : { channel: "chrome" as const }

export default defineConfig({
    testDir: "./tests/visual",
    fullyParallel: false,
    forbidOnly: Boolean(process.env.CI),
    retries: 0,
    workers: 1,
    // Missing baselines must fail without writing a new file; only the explicit
    // `test:visual:update` command may change snapshots.
    updateSnapshots: "none",
    preserveOutput: "always",
    reporter: [["list"]],
    expect: {
        toHaveScreenshot: {
            maxDiffPixelRatio: 0.01,
            animations: "disabled",
        },
    },
    use: {
        baseURL: BASE_URL,
        trace: "retain-on-failure",
    },
    projects: [
        {
            name: "desktop",
            use: {
                ...devices["Desktop Chrome"],
                ...chromeChannel,
                viewport: { width: 1440, height: 900 },
            },
        },
        {
            name: "mobile",
            use: { ...devices["Pixel 7"], ...chromeChannel },
        },
        ...(allBrowsers
            ? [
                  {
                      name: "firefox",
                      use: { ...devices["Desktop Firefox"] },
                      testIgnore: /visual\.spec/,
                  },
                  {
                      name: "webkit",
                      use: { ...devices["Desktop WebKit"] },
                      testIgnore: /visual\.spec/,
                  },
              ]
            : []),
    ],
    webServer: {
        command: `bun run build && bun run start -- -p ${PORT}`,
        url: `${BASE_URL}/en`,
        timeout: 240_000,
        reuseExistingServer: !process.env.CI,
    },
})
