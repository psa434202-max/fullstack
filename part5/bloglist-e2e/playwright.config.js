const path = require('node:path')
const { defineConfig } = require('@playwright/test')

const backendDirectory = path.resolve(__dirname, '../../part4/bloglist')
const frontendDirectory = path.resolve(__dirname, '../bloglist-frontend')

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:5174',
    browserName: 'chromium'
  },
  webServer: [
    {
      command: 'node start-test.js',
      cwd: backendDirectory,
      url: 'http://127.0.0.1:3004/api/blogs',
      reuseExistingServer: false,
      timeout: 120000,
      env: {
        ...process.env,
        NODE_ENV: 'test',
        PORT: '3004'
      }
    },
    {
      command: 'npm run dev -- --host 127.0.0.1 --port 5174',
      cwd: frontendDirectory,
      url: 'http://127.0.0.1:5174',
      reuseExistingServer: false,
      timeout: 120000,
      env: {
        ...process.env,
        API_PROXY_TARGET: 'http://127.0.0.1:3004'
      }
    }
  ]
})