import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: 'https://example.com', // set to the deployed URL / custom domain
  // Inline the CSS into the HTML so first paint doesn't wait on a stylesheet request.
  build: { inlineStylesheets: 'always' },
});
