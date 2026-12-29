import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: 'https://example.com', // set to the deployed URL / custom domain
  // Inline the CSS into the HTML so first paint doesn't wait on a stylesheet request.
  build: { inlineStylesheets: 'always' },
  // These load lazily, so pre-bundle them up front: otherwise the dev server can answer
  // 504 "Outdated Optimize Dep" and leave the treat box or the 3D cake empty.
  vite: {
    optimizeDeps: {
      include: ['matter-js', 'three', 'three/examples/jsm/environments/RoomEnvironment.js', 'gsap', 'gsap/ScrollTrigger', 'lenis'],
    },
  },
});
