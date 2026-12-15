import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { seoPlugin } from './server/seo-plugin.js';
import { enquiryApiPlugin } from './server/vite-plugin.js';

export default defineConfig({
  plugins: [react(), enquiryApiPlugin(), seoPlugin()],
  server: {
    port: 5173,
    allowedHosts: true,
  },
  preview: {
    port: 5173,
    allowedHosts: true,
  },
});
