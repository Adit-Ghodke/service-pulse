import { once } from 'node:events'
import { expect, test, vi } from 'vitest'
import { createApp } from '../server/app'
import vercelApp from '../api/usage'
import raw from '../data/service-usage.json'

test('Vercel entry point serves the packaged dataset at /api/usage', async () => {
  const server = vercelApp.listen(0, '127.0.0.1')
  try {
    await once(server, 'listening')
    const address = server.address()
    if (!address || typeof address === 'string') throw Error('No test port')
    const res = await fetch(`http://127.0.0.1:${address.port}/api/usage`)
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({ coverage: { input: 241, accepted: 239 } })
  } finally {
    server.close()
  }
})

test.each([[JSON.stringify(raw), 200], ['{bad', 500], ['[]', 500]] as const)(
  'GET /api/usage returns a controlled response (case %#)', async (file, status) => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const server = createApp(() => file).listen(0, '127.0.0.1')
    try {
      await once(server, 'listening')
      const address = server.address()
      if (!address || typeof address === 'string') throw Error('No test port')
      const origin = 'http://127.0.0.1:' + address.port
      const response = await fetch(origin + '/api/usage', { signal: AbortSignal.timeout(2000) })
      expect(response.status).toBe(status)
      const body = await response.json()
      if (status === 500) expect(body).toEqual({ error: 'Usage data unavailable' })
      else {
        expect(body.rows).toHaveLength(239)
        expect(body.services).toHaveLength(8)
        expect((await fetch(origin + '/api/other')).status).toBe(404)
        expect((await fetch(origin + '/data/service-usage.json')).status).toBe(404)
      }
    } finally {
      server.close()
      log.mockRestore()
    }
  })
