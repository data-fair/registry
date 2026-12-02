import { test, expect } from '@playwright/test'
import { anonymousAx, superAdmin } from './support/axios.ts'

test.describe('Ping', () => {
  test('should respond ok without cache', { tag: '@smoke' }, async () => {
    const res = await anonymousAx.get('/api/ping')
    expect(res.data).toBe('ok')
    expect(String(res.headers['cache-control'])).toContain('no-store')
  })

  test('admin status lists the own dependencies of the service', async () => {
    await expect(anonymousAx.get('/api/admin/status')).rejects.toMatchObject({ status: 401 })
    const res = await (await superAdmin).get('/api/admin/status')
    expect(res.data.status).toBe('ok')
    expect(res.data.details.map((d: any) => d.name)).toEqual(['mongodb', 'files-storage'])
  })
})
