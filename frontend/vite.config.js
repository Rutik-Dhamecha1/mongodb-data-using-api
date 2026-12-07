import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // port: 5173,
    port: 10000,
    proxy: {
      '/api': {
        // target: 'http://localhost:5000',
        target: 'https://mongodb-data-using-api-backend.onrender.com',
        changeOrigin: true,
      },
    },
  },
});

