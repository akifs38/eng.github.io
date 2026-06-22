/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages proje sitesi: https://akifs38.github.io/eng.github.io/
// Bu yüzden base path repo adıyla aynı olmalı.
export default defineConfig({
  base: '/eng.github.io/',
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
