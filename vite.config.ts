import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    optimizeDeps: {
      esbuildOptions: {
        target: 'esnext',
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      // Minify CSS aggressively
      cssMinify: true,
      // Use esbuild for faster minification (default) — no terser needed
      minify: 'esbuild',
      chunkSizeWarningLimit: 700,
      // Enable module preload polyfill for better preloading
      modulePreload: {
        polyfill: true,
      },
      rollupOptions: {
        output: {
          // Use content-hash in filenames for immutable caching
          entryFileNames: 'assets/[name]-[hash].js',
          chunkFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash][extname]',
          manualChunks(id) {
            if (id.includes('node_modules')) {
              // Three.js is very heavy — isolate it completely
              if (id.includes('three')) return 'vendor-three';
              // React core
              if (id.includes('react-dom')) return 'vendor-react-dom';
              if (id.includes('/react/') || id.includes('react/index')) return 'vendor-react';
              // Animation libs
              if (id.includes('motion')) return 'vendor-motion';
              if (id.includes('gsap')) return 'vendor-gsap';
              // UI libs
              if (id.includes('lucide-react')) return 'vendor-icons';
              if (id.includes('lenis')) return 'vendor-lenis';
              // Remaining node_modules in one vendor chunk
              return 'vendor';
            }
          },
        },
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
