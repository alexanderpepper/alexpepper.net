import { defineConfig } from 'vite'
import { sveltekit } from '@sveltejs/kit/vite'
import adapter from '@sveltejs/adapter-node'

const api = process.env.API_DEV === '1'
export default defineConfig({
  plugins: [sveltekit({ adapter: adapter(), outDir: api ? '.svelte-kit-api' : '.svelte-kit' })],
  cacheDir: api ? 'node_modules/.vite-api' : 'node_modules/.vite',
  server: { watch: { usePolling: process.env.CHOKIDAR_USEPOLLING === 'true' } }
})
