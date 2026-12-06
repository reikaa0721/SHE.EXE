import { defineConfig } from '@playwright/test';

const externalUrl = process.env.BASE_URL;

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: externalUrl || 'http://127.0.0.1:3000',
    launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: externalUrl ? undefined : {
    command: 'npm run preview',
    url: 'http://127.0.0.1:3000',
    reuseExistingServer: true,
  },
});
