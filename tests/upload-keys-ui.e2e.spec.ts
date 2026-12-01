import { test, expect, type Page } from '@playwright/test'
import { superAdmin, clean } from './support/axios.ts'

test.describe('Upload key deletion (UI)', () => {
  test.beforeEach(async ({ page }) => {
    await clean()
    const ax = await superAdmin
    await ax.post('/api/v1/api-keys', { type: 'upload', name: 'e2e-delete-me' })
    await loginAdmin(page)
  })

  test('deleting an upload key asks for a confirmation first', async ({ page }) => {
    await page.goto('/registry/admin')
    const row = page.getByRole('row').filter({ hasText: 'e2e-delete-me' })
    await expect(row).toBeVisible()

    await row.getByRole('button', { name: 'Supprimer' }).click()
    await expect(page.getByText('Supprimer cette clé ?')).toBeVisible()
    await page.getByRole('button', { name: 'Annuler' }).click()
    await expect(page.getByText('Supprimer cette clé ?')).toBeHidden()
    await expect(row).toBeVisible()

    await row.getByRole('button', { name: 'Supprimer' }).click()
    await page.locator('.v-overlay__content').getByRole('button', { name: 'Supprimer' }).click()
    await expect(row).toBeHidden()

    const ax = await superAdmin
    const keys = (await ax.get('/api/v1/api-keys?type=upload')).data.results
    expect(keys.find((k: any) => k.name === 'e2e-delete-me')).toBeUndefined()
  })
})

// Logs in as an admin (admin mode on) by replaying the simple-directory password
// flow on the page's request context, so the browser context carries the session.
async function loginAdmin (page: Page) {
  const directoryUrl = `http://${process.env.DEV_HOST}:${process.env.NGINX_PORT}/simple-directory`
  const res = await page.request.post(directoryUrl + '/api/auth/password', {
    data: { email: 'test_registry_superadmin@test.com', password: 'passwd', adminMode: true },
    params: { redirect: directoryUrl },
    maxRedirects: 0
  })
  let callbackUrl = (await res.text()).trim()
  if (callbackUrl.startsWith(directoryUrl + '/simple-directory')) {
    callbackUrl = callbackUrl.replace(directoryUrl + '/simple-directory', directoryUrl)
  }
  await page.request.get(callbackUrl, { maxRedirects: 0 })
}
