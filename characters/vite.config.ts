import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  base: '/DM-station/characters/',
  plugins: [svelte()],
  build: { outDir: '../dist/characters', emptyOutDir: false }
});
