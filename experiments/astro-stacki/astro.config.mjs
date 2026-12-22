import { defineConfig } from 'astro/config';

// The bench builds with SITE_BASE=/astro so one server can serve all three arms from one origin.
// The default is the root: Stacki Studio's preview always opens "/" and ignores Astro's base.
export default defineConfig({
  base: process.env.SITE_BASE ?? '/',
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
