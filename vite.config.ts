import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  publicDir: false,
  resolve: {
  alias: [
    {
      find: /^(\.\.?\/)+([^/]+\/)+([^/]+)$/,
      replacement: fileURLToPath(new URL('./$3', import.meta.url)),
    },
    {
      find: '@',
      replacement: fileURLToPath(new URL('./', import.meta.url)),
    },
  ],
},
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
