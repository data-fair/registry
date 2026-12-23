import { test, expect } from './fixtures/login.ts'
import { superAdmin, clean } from './support/axios.ts'

test.describe('Read API key creation (UI)', () => {
  test.beforeEach(async () => {
    await clean()
    // Grant test_registry_org1 org access so the API Keys tab becomes available.
    const admin = await superAdmin
    await admin.post('/api/v1/access-grants', { account: { type: 'organization', id: 'test_registry_org1' } })
  })

  // Regression: the create form used to send the whole session account as
  // `owner`, including `name`, which the post-req schema rejects.
  test('an org member can create then delete a read key from the keys tab', async ({ page, goToWithAuth }) => {
    await goToWithAuth('/registry/', 'test_registry_org1_admin', { org: 'test_registry_org1' })
    await page.getByRole('tab', { name: 'Clés API' }).click()
    await page.getByLabel('Nom de la clé').fill('my-federation-key')
    await page.getByRole('button', { name: 'Créer' }).click()
    await expect(page.getByText('Clé créée avec succès')).toBeVisible()

    const row = page.getByRole('row').filter({ hasText: 'my-federation-key' })
    await row.getByRole('button', { name: 'Supprimer' }).click()
    await page.locator('.v-overlay__content').getByRole('button', { name: 'Supprimer' }).click()
    await expect(row).toBeHidden()
  })
})
