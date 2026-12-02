import { test as base, expect } from '@playwright/test'
import { loginFixtures, type GoToWithAuth } from '@data-fair/lib-node/playwright-login.js'

const baseUrl = `http://${process.env.DEV_HOST}:${process.env.NGINX_PORT}`

// the `test` of the e2e specs: goToWithAuth(url, user, account?) and the page override (French UI)
// come from the shared login helper of @data-fair/lib-node
export const test = base.extend<{ goToWithAuth: GoToWithAuth }>(
  loginFixtures({ baseUrl, redirect: `${baseUrl}/registry/` })
)

export { expect }
