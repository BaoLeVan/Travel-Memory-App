import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    hmr: {
      protocol: 'wss',     // Chạy qua SSL/HTTPS nên dùng wss
      host: 'localhost',
      clientPort: 4443,    // Ép client kết nối WebSocket qua đúng cổng Nginx bên ngoài máy thật
  },
  },
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('leaflet') || id.includes('react-leaflet')) {
              return 'map-vendor';
            }
            if (id.includes('@ionic/react') || id.includes('@ionic/core') || id.includes('ionicons')) {
              return 'ionic-vendor';
            }
            if (id.includes('react-router') || id.includes('history')) {
              return 'router-vendor';
            }
            if (id.includes('react') || id.includes('react-dom') || id.includes('scheduler')) {
              return 'react-vendor';
            }
          }
        },
      },
    },
  },
});
