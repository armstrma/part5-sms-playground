/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// GitHub Pages serves the site from https://<user>.github.io/<repo>/, so assets need that base path.
// Override with BASE_PATH (e.g. BASE_PATH=/ for local preview at the root).
export default defineConfig({
  base: process.env.BASE_PATH ?? '/part5-sms-playground/',
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
});
