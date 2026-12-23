<template>
  <df-layout-fetch-error
    v-if="artefactFetch.error.value"
    :error="artefactFetch.error.value"
    :retry="artefactFetch.refresh"
    data-iframe-height
  />

  <v-container
    v-else-if="artefact"
    data-iframe-height
  >
    <!-- Mirror banner (admin) -->
    <v-alert
      v-if="adminMode && artefact.origin"
      color="primary"
      variant="outlined"
      class="mb-4"
    >
      {{ t('mirroredFrom', { origin: artefact.origin }) }}
    </v-alert>

    <!-- Deprecation notice -->
    <v-alert
      v-if="artefact.deprecated"
      type="warning"
      variant="outlined"
      class="mb-4"
    >
      {{ t('deprecatedNotice') }}
    </v-alert>

    <!-- No access alert -->
    <v-alert
      v-if="!hasGrant && session.state.account"
      color="primary"
      variant="outlined"
      class="mb-4"
    >
      {{ t('noAccessGrant') }}
    </v-alert>
    <v-alert
      v-if="!session.state.account"
      color="primary"
      variant="outlined"
      class="mb-4"
    >
      {{ t('loginRequired') }}
    </v-alert>

    <!-- Metadata -->
    <artefact-metadata
      :artefact="artefact"
      :can-download="hasGrant && !!artefact.path"
    />

    <!-- Admin edit form (metadata + thumbnail), ahead of the technical sections -->
    <artefact-edit
      v-if="adminMode"
      :artefact="artefact"
      @changed="artefactFetch.refresh"
    />

    <!-- Admin tooling (vulnerability scan, danger zone) -->
    <artefact-admin
      v-if="adminMode"
      :artefact="artefact"
      @changed="artefactFetch.refresh"
    />
  </v-container>

  <v-container v-else>
    <v-skeleton-loader type="card, card, card" />
  </v-container>
</template>

<i18n lang="yaml">
en:
  artefacts: Artefacts
  noAccessGrant: Contact your administrator to get download access.
  loginRequired: Log in to access downloads.
  mirroredFrom: "This artefact is mirrored from the remote registry: {origin}"
  deprecatedNotice: "This artefact is deprecated. It remains available but is no longer recommended."
fr:
  artefacts: Artefacts
  noAccessGrant: "Contactez votre administrateur pour obtenir un accès aux téléchargements."
  loginRequired: "Connectez-vous pour accéder aux téléchargements."
  mirroredFrom: "Cet artefact est un miroir du registre distant : {origin}"
  deprecatedNotice: "Cet artefact est déprécié. Il reste disponible mais n'est plus recommandé."
</i18n>

<script setup lang="ts">
import type { Artefact } from '#api/types'
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { localized } from '~/utils/localized'

const { t, locale } = useI18n()
const route = useRoute('/artefacts/[id]')
const session = useSession()

const artefactId = computed(() => decodeURIComponent(route.params.id as string))
const adminMode = computed(() => !!session.state.user?.adminMode)

const artefactFetch = useFetch<Artefact>(
  () => `${$apiPath}/v1/artefacts/${encodeURIComponent(artefactId.value)}`,
  { notifError: false }
)
const artefact = computed(() => artefactFetch.data.value)

usePageBreadcrumbs(() => [
  { text: t('artefacts'), to: '/admin/registry/' },
  { text: localized(artefact.value?.title, locale.value) || artefact.value?.name || artefactId.value }
])

const hasGrant = ref(adminMode.value)
if (!adminMode.value && session.state.account) {
  $fetch('/v1/access-grants/me').then(() => { hasGrant.value = true }).catch(() => {})
}
</script>
