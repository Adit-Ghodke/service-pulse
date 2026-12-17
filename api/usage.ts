import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createApp } from '../server/app.ts'

const file = join(process.cwd(), 'data', 'service-usage.json')
export default createApp(() => readFileSync(file, 'utf8'))
