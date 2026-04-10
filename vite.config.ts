import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import pkg from './package.json';

export default defineConfig(({ mode }) => ({
  server: {
    port: 5190,
    host: true,
  },
  plugins: [vue(), tailwindcss()],
  build: {
    sourcemap: mode === 'staging',
    rollupOptions: {
      output: {
        manualChunks: {
          map: ['leaflet'],
          charts: ['chart.js', 'vue-chartjs'],
          pdf: ['jspdf', 'jspdf-autotable'],
        },
      },
    },
  },
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(pkg.version),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
}));
