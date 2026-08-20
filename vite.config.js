import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backendTarget = env.VITE_API_BASE || 'https://localhost:7002';

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      strictPort: true, // Strictly lock to port 5173
      proxy: {
        '/api': {
          target: backendTarget,
          changeOrigin: true,
          secure: false, // Support local ASP.NET dev HTTPS certificates
        },
      },
    },
  };
});
