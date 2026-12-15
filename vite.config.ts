import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/',
  cacheDir: '.cache/vite',
  plugins: [react()],
  build: {
    manifest: true,
    rollupOptions: {
      input: {
        home: fileURLToPath(new URL('./index.html', import.meta.url)),
        privacy: fileURLToPath(new URL('./privacy/index.html', import.meta.url)),
        support: fileURLToPath(new URL('./support/index.html', import.meta.url)),
        blockInstagram: fileURLToPath(new URL('./block-instagram/index.html', import.meta.url)),
        press: fileURLToPath(new URL('./press/index.html', import.meta.url)),
        study: fileURLToPath(new URL('./study/index.html', import.meta.url))
      }
    }
  }
});
