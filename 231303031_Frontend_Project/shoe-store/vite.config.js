import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],

  server: {
    proxy: {
      // Vite chuyển yêu cầu đến Sneaker Daily 
      '/rss-proxy': {
        target: 'https://sneakerdaily.vn',
        changeOrigin: true,
        proxyTimeout: 7000,
        rewrite: (path) => path.replace(/^\/rss-proxy/, ''),
      },
    },
  },
});