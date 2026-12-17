import { readFileSync } from 'node:fs'
import { createApp } from './app'

const file = new URL('../data/service-usage.json', import.meta.url)
const app = createApp(() => readFileSync(file, 'utf8'))
const port = Number(process.env.PORT ?? 3000)
app.listen(port, '127.0.0.1', error => {
  if (error) throw error
  console.log(`http://127.0.0.1:${port}`)
})
