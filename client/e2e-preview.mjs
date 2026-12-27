import { build, preview } from 'vite'
import { resolve } from 'node:path'
import { writeFile, rename } from 'node:fs/promises'

const [backend, readyFile, port] = process.argv.slice(2)
const outDir = resolve(readyFile, '../dist')
await build({
  define: { 'import.meta.env.VITE_API_BASE_URL': JSON.stringify(backend + '/api/v1') },
  build: { outDir, emptyOutDir: true },
})
const server = await preview({
  build: { outDir },
  preview: { host: '127.0.0.1', port: Number(port), strictPort: true },
})
await writeFile(readyFile + '.tmp', String(server.httpServer.address().port))
await rename(readyFile + '.tmp', readyFile)
