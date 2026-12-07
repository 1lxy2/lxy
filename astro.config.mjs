import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://1lxy2.github.io',
  base: '/lxy',
  output: 'static',
  build: { format: 'directory' },
});
