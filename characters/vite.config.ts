import { defineConfig } from 'vite';
import { svelte, vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  base: '/DM-station/characters/',
  plugins: [svelte({ preprocess: vitePreprocess() })],
  build: { outDir: '../dist/characters', emptyOutDir: false }
});
