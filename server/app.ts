import express from 'express'
import { fileURLToPath } from 'node:url'
import { clean } from './clean.ts'

export function createApp(read: () => string) {
  const app = express()
  try {
    const usage = clean(JSON.parse(read()))
    app.get('/api/usage', (_req, res) => res.json(usage))
  } catch (error) {
    console.error('Cannot load service usage', error)
    app.get('/api/usage', (_req, res) => res.status(500).json({ error: 'Usage data unavailable' }))
  }
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Unknown endpoint' }))
  app.use(express.static(fileURLToPath(new URL('../dist/', import.meta.url))))
  return app
}
