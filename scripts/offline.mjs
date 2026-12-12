import { spawnSync } from 'node:child_process'
import * as fs from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const project = fileURLToPath(new URL('../', import.meta.url))
const require = createRequire(import.meta.url)
const modules = process.env.STONE_HOUSE_OFFLINE_MODULES
  ?? path.resolve(project, '../cats-main/cats-main/node_modules')
const source = path.join(project, 'src')
const output = path.join(project, 'dist')
const compiled = path.join(project, '.local-toolchain/compiled')

async function build() {
  const typescript = path.join(modules, 'typescript')
  const webpackPath = path.join(modules, 'next/dist/compiled/webpack/webpack.js')
  if (!fs.existsSync(webpackPath) || !fs.existsSync(path.join(typescript, 'bin/tsc'))) {
    throw new Error('Vite is missing. Run npm install in the project folder, then retry.')
  }

  const checked = spawnSync(process.execPath, [path.join(typescript, 'bin/tsc'), '--noEmit'], {
    cwd: project,
    stdio: 'inherit',
  })
  if (checked.status !== 0) throw new Error('TypeScript checking failed.')

  const ts = require(typescript)
  const webpack = require(webpackPath)
  webpack.init()
  fs.mkdirSync(compiled, { recursive: true })
  fs.mkdirSync(output, { recursive: true })
  for (const file of fs.readdirSync(source).filter(name => /\.tsx?$/.test(name) && !name.endsWith('.d.ts'))) {
    const original = fs.readFileSync(path.join(source, file), 'utf8')
    const code = original.replace(/^import ['"]\.\/style\.css['"]\s*$/m, '')
    const result = ts.transpileModule(code, {
      fileName: file,
      compilerOptions: { module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020 },
    })
    fs.writeFileSync(path.join(compiled, file.replace(/\.tsx?$/, '.js')), result.outputText)
  }

  const compiler = webpack.webpack({
    mode: 'production',
    entry: path.join(compiled, 'main.js'),
    output: { path: output, filename: 'app.js' },
    module: { rules: [{ test: /\.js$/, resolve: { fullySpecified: false } }] },
    optimization: { minimize: false },
    performance: false,
  })
  await new Promise((resolve, reject) => {
    compiler.run((error, stats) => {
      compiler.close(closeError => {
        if (error || closeError) reject(error ?? closeError)
        else if (stats.hasErrors()) reject(new Error(stats.toString({ all: false, errors: true })))
        else resolve()
      })
    })
  })
  const terserPath = path.join(modules, 'next/dist/compiled/terser')
  if (fs.existsSync(terserPath)) {
    const bundle = path.join(output, 'app.js')
    const minified = await require(terserPath).minify(fs.readFileSync(bundle, 'utf8'), {
      format: { comments: /@license|@preserve/ },
    })
    if (minified.code) fs.writeFileSync(bundle, minified.code)
  }

  const publicPath = path.join(project, 'public')
  if (fs.existsSync(publicPath)) fs.cpSync(publicPath, output, { recursive: true })
  fs.writeFileSync(path.join(output, 'style.css'), fs.readFileSync(path.join(source, 'style.css'), 'utf8').replaceAll("url('/stone-house-", "url('./stone-house-"))
  for (const entry of htmlEntries()) {
    const html = fs.readFileSync(path.join(project, entry), 'utf8')
      .replace('</head>', '<link rel="stylesheet" href="./style.css"></head>')
      .replace('<script type="module" src="/src/main.tsx"></script>', '<script defer src="./app.js"></script>')
    fs.writeFileSync(path.join(output, entry), html)
  }
}

function htmlEntries() {
  return fs.readdirSync(project, { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.html')).map(entry => entry.name)
}

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
}

function serve(port) {
  const server = createServer((request, response) => {
    let pathname
    try {
      pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
    } catch {
      response.writeHead(400).end()
      return
    }
    const relative = pathname === '/' ? 'index.html' : pathname.slice(1)
    const file = path.resolve(output, relative)
    if (!file.startsWith(output + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
      response.writeHead(404).end()
      return
    }
    response.setHeader('Content-Type', mime[path.extname(file)] ?? 'application/octet-stream')
    response.setHeader('Cache-Control', 'no-cache')
    if (request.method === 'HEAD') response.end()
    else fs.createReadStream(file).on('error', () => response.destroy()).pipe(response)
  })
  server.on('error', error => {
    if (error.code === 'EADDRINUSE' && port < 65535) server.listen(++port, '127.0.0.1')
    else { console.error(error.message); process.exit(1) }
  })
  server.on('listening', () => console.log('  Local: http://127.0.0.1:' + server.address().port + '/'))
  server.listen(port, '127.0.0.1')
}

function watch() {
  let timer
  let pending = Promise.resolve()
  function schedule() {
    clearTimeout(timer)
    timer = setTimeout(() => {
      pending = pending.then(build).then(() => console.log('Rebuilt. Refresh the browser.'))
        .catch(error => console.error(error.message))
    }, 180)
  }
  fs.watch(source, schedule)
  fs.watch(project, (_event, file) => { if (file?.endsWith('.html')) schedule() })
}

export async function runOffline(mode, args) {
  console.log('Vite is unavailable. Using the locally available React build tools.')
  if (mode !== 'preview' || !existsSyncBuild()) await build()
  if (mode === 'build') { console.log('Built dist/'); return }

  const index = args.indexOf('--port')
  const port = index === -1 ? (mode === 'preview' ? 4173 : 5173) : Number(args[index + 1])
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Choose a port from 1 to 65535.')
  serve(port)
  if (mode === 'dev') watch()
}

function existsSyncBuild() {
  return fs.existsSync(path.join(output, 'index.html'))
}
