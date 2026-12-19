import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The backend CORS allowlist only trusts http://localhost:5173, so never fall back to another port.
  server: { port: 5173, strictPort: true },
});