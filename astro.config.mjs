import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import { d1, r2 } from '@emdash-cms/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, passthroughImageService, memoryCache } from 'astro/config';
import emdash from 'emdash/astro';
export default defineConfig({
 output: 'server', adapter: cloudflare(),
 build: {inlineStylesheets: 'always'},
 cache: {provider: memoryCache({max: 100})},
 routeRules: {
  '/': {maxAge: 60, tags: ['pages','projects','services','all']},
  '/about': {maxAge: 60, tags: ['pages','all']},
  '/services': {maxAge: 60, tags: ['pages','services','all']},
  '/projects': {maxAge: 60, tags: ['pages','projects','all']},
  '/projects/[slug]': {maxAge: 60, tags: ['projects','all']},
  '/showroom': {maxAge: 60, tags: ['pages','all']},
  '/contact': {maxAge: 60, tags: ['pages','services','all']}
 },
 image: { service: process.env.TEMPLATE_LOCAL_IMAGES === '1' ? passthroughImageService() : undefined, layout: 'constrained', responsiveStyles: true },
 vite: {plugins: [tailwindcss()]},
 integrations: [react(), emdash({fonts: false, database: d1({binding: 'DB',session: 'auto',coalesce: true}),storage: r2({binding: 'MEDIA'})})],
 devToolbar: {enabled:false}
});
