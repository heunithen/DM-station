import { defineConfig } from 'vite';
import { svelte, vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  // La aplicación avanzada es la única interfaz publicada en la raíz de GitHub Pages.
  base: '/DM-station/',
  plugins: [svelte({ preprocess: vitePreprocess() })],
  build: { outDir: '../dist', emptyOutDir: true }
});
