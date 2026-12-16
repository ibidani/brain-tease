import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';

const systemChromium = '/usr/bin/chromium';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 90_000,
  retries: 0,
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:3100',
    viewport: { width: 1280, height: 720 },
    launchOptions: existsSync(systemChromium)
      ? { executablePath: systemChromium }
      : undefined,
  },
  webServer: {
    command: 'npx next start -H 127.0.0.1 -p 3100',
    url: 'http://127.0.0.1:3100/demo/select',
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
