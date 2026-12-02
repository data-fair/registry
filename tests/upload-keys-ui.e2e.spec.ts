import { test, expect } from './fixtures/login.ts'
import { superAdmin, clean } from './support/axios.ts'

test.describe('Upload key deletion (UI)', () => {
  test.beforeEach(async () => {
    await clean()
    const ax = await superAdmin
    await ax.post('/api/v1/api-keys', { type: 'upload', name: 'e2e-delete-me' })
  })

  test('deleting an upload key asks for a confirmation first', async ({ page, goToWithAuth }) => {
    await goToWithAuth('/registry/admin', 'test_registry_superadmin', { adminMode: true })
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
