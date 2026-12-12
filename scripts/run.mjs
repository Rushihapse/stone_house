import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const [mode, ...args] = process.argv.slice(2)
const vite = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url))

if (existsSync(vite)) {
  if (mode === 'build') {
    const tsc = require.resolve('typescript/bin/tsc')
    const check = spawnSync(process.execPath, [tsc, '--noEmit'], { stdio: 'inherit' })
    if (check.status !== 0) process.exit(check.status ?? 1)
  }
  const command = mode === 'dev' ? [] : [mode]
  const host = mode === 'build' ? [] : ['--host', '127.0.0.1']
  const result = spawnSync(process.execPath, [vite, ...command, ...host, ...args], { stdio: 'inherit' })
  process.exitCode = result.status ?? 1
} else {
  const { runOffline } = await import('./offline.mjs')
  await runOffline(mode, args)
}
