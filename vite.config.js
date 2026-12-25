import { defineConfig } from 'vite';

// Set BASE_PATH=/repo-name/ when publishing to GitHub Pages under a repository.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  server: { port: 5210, strictPort: true },
  preview: { port: 5211, strictPort: true },
  build: { target: 'es2022', chunkSizeWarningLimit: 700 },
});
