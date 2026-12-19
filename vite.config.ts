import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import fs from 'node:fs';

const flatRootPlugin = {
  name: 'flat-root-resolver',
  resolveId(source: string) {
   if ( !source.endsWith('.css') && ( source.startsWith('./') || source.startsWith('../') || source.startsWith('@/') )) {
      const base = path.basename(source);
      for (const ext of ['', '.tsx', '.ts', '.jsx', '.js', '.css']) {
        const candidate = path.resolve(process.cwd(), base + ext);
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          return candidate;
        }
      }
    }
    return null;
  },
};

export default defineConfig({
  plugins: [flatRootPlugin, react()],
  publicDir: false,
});
