import { readFileSync } from 'node:fs'
import { createApp } from './app.ts'

const file = new URL('../data/service-usage.json', import.meta.url)
const app = createApp(() => readFileSync(file, 'utf8'))
function start(port: number) {
  const server = app.listen(port, '127.0.0.1', error => {
    if (error && 'code' in error && error.code === 'EADDRINUSE' && !process.env.PORT && port !== 0) {
      console.log(`Port ${port} is busy. Using a free local port instead.`)
      start(0)
      return
    }
    if (error) throw error
    const address = server.address()
    if (address && typeof address !== 'string') console.log(`http://127.0.0.1:${address.port}`)
  })
}

start(Number(process.env.PORT ?? 3000))
