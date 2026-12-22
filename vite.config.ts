import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function resolveBasePath(): string {
  if (process.env.GITHUB_PAGES !== 'true') return '/';
  if (process.env.GITHUB_PAGES_BASE) return process.env.GITHUB_PAGES_BASE;
  const repoFull = process.env.GITHUB_REPOSITORY ?? '';
  const repoName = repoFull.split('/')[1];
  return repoName ? `/${repoName}/` : '/AmulSpray/';
}

export default defineConfig({
  base: resolveBasePath(),
  plugins: [react()],
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
});
