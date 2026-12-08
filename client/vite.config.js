import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    proxy: {
      '/server': 'http://127.0.0.1:8000',
    },
  },
});
