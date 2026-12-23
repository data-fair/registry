import { test, expect } from './fixtures/login.ts'
import FormData from 'form-data'
import { superAdmin, axiosWithApiKey, clean } from './support/axios.ts'
import { createTestTarball } from './support/test-tarball.ts'

const layoutPkgId = '@test_registry_/layout-pkg@1'

test.beforeAll(async () => {
  await clean()
  const ax = await superAdmin
  const keyRes = await ax.post('/api/v1/api-keys', { type: 'upload', name: 'e2e-layout' })
  const upload = axiosWithApiKey(keyRes.data.key)

  const tarball = await createTestTarball({ name: '@test_registry_/layout-pkg', version: '1.0.0' })
  const form = new FormData()
  form.append('file', tarball, { filename: 'package.tgz', contentType: 'application/gzip' })
  await upload.post('/api/v1/artefacts/npm/' + encodeURIComponent(layoutPkgId), form, { headers: form.getHeaders() })
  await ax.patch('/api/v1/artefacts/' + encodeURIComponent(layoutPkgId), { public: true })
})

test.describe('App layout (anonymous)', () => {
  // The list page emits a single artefact-count crumb so an embedding shell
  // (data-fair) does not open the Registry tab on an empty trail — see a61123d.
  test('home page shows the artefacts list with a single count breadcrumb', { tag: '@smoke' }, async ({ page }) => {
    await page.goto('/registry/')
    await expect(page.locator('header').getByText('@data-fair/registry')).toBeVisible()
    const crumbs = page.locator('.v-breadcrumbs .v-breadcrumbs-item')
    await expect(crumbs).toHaveCount(1)
    await expect(crumbs.first()).toContainText('artefact')
    await expect(page.getByText(layoutPkgId).first()).toBeVisible()
  })

  test('a list that cannot be loaded shows the error, then the artefacts after a retry', async ({ page }) => {
    const list = /\/registry\/api\/v1\/artefacts\?/
    await page.route(list, route => route.fulfill({ status: 500, contentType: 'text/plain', body: 'list failure' }))
    await page.goto('/registry/')
    await expect(page.getByText('list failure')).toBeVisible()
    await page.unroute(list)
    await page.getByRole('button', { name: 'Réessayer' }).click()
    await expect(page.getByText(layoutPkgId).first()).toBeVisible()
  })

  test('artefact detail shows two-level breadcrumbs and first crumb navigates home', async ({ page }) => {
    await page.goto('/registry/artefacts/' + encodeURIComponent(layoutPkgId))
    const crumbs = page.locator('.v-breadcrumbs .v-breadcrumbs-item')
    await expect(crumbs).toHaveCount(2)
    await expect(crumbs.first()).toHaveText('Artefacts')
    await expect(crumbs.nth(1)).toContainText('@test_registry_/layout-pkg')
    await expect(page.locator('#artefact-admin')).toHaveCount(0)

    await crumbs.first().click()
    await expect(page).toHaveURL(/\/registry\/$/)
  })

  test('only one app bar renders', async ({ page }) => {
    await page.goto('/registry/')
    await expect(page.locator('header.v-app-bar')).toHaveCount(1)
  })

  test('app bar has no admin link for anonymous visitors', async ({ page }) => {
    await page.goto('/registry/')
    await expect(page.locator('header').getByRole('link', { name: 'Administration' })).toHaveCount(0)
  })
})

test.describe('Admin layout', () => {
  test('app bar shows the admin link', async ({ page, goToWithAuth }) => {
    await goToWithAuth('/registry/', 'test_registry_superadmin', { adminMode: true })
    await expect(page.locator('header').getByRole('link', { name: 'Administration' })).toBeVisible()
  })

  test('admin page stacks the three section-tabs with titles and subtitles', { tag: '@smoke' }, async ({ page, goToWithAuth }) => {
    await goToWithAuth('/registry/admin', 'test_registry_superadmin', { adminMode: true })
    for (const id of ['#api-keys', '#access-grants', '#remote-registries']) {
      await expect(page.locator(id)).toBeVisible()
      await expect(page.locator(`${id} .text-title-large`)).not.toBeEmpty()
      await expect(page.locator(`${id} .text-body-medium`).first()).not.toBeEmpty()
    }
  })

  test('artefact detail shows inline admin editing sections', async ({ page, goToWithAuth }) => {
    await goToWithAuth('/registry/artefacts/' + encodeURIComponent(layoutPkgId), 'test_registry_superadmin', { adminMode: true })
    await expect(page.locator('#artefact-admin')).toBeVisible()
  })

  test('access grants section searches accounts and grants access', async ({ page, goToWithAuth }) => {
    await goToWithAuth('/registry/admin', 'test_registry_superadmin', { adminMode: true })
    const search = page.locator('#access-grants input').first()
    await search.click()
    await search.fill('Registry Test Organization')

    // Search hits the simple-directory accounts endpoint; pick the matching org.
    await page.getByRole('option', { name: /Registry Test Organization 1/ }).click()
    await page.locator('#access-grants .v-btn--variant-flat').click()

    const grantsTable = page.locator('#access-grants table')
    await expect(grantsTable).toContainText('Registry Test Organization 1')
    await expect(grantsTable).toContainText('test_registry_org1')

    await grantsTable.getByRole('button', { name: 'Révoquer' }).first().click()
    const confirm = page.locator('.v-overlay__content').filter({ hasText: 'Révoquer cet accès ?' })
    await confirm.getByRole('button', { name: 'Annuler' }).click()
    await expect(grantsTable).toContainText('test_registry_org1')
  })
})
