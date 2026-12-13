import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./e2e',timeout:45000,workers:1,use:{baseURL:process.env.PARKMITRA_E2E_URL||'http://127.0.0.1:5175',headless:true,launchOptions:process.platform==='win32'?{executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}:{}}});
