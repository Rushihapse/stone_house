import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const entries = readdirSync(new URL('./', import.meta.url)).filter(file => file.endsWith('.html'))

export default {
  base: './',
  build: {
    rollupOptions: {
      input: Object.fromEntries(entries.map(file => [file.slice(0, -5), fileURLToPath(new URL(file, import.meta.url))])),
    },
  },
}
