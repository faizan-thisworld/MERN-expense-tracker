import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The proxy makes the API same-origin in dev, so cookies just work.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:5000' } },
});
