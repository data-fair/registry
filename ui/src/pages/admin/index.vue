<template>
  <v-container data-iframe-height>
    <df-section-tabs
      v-if="$uiConfig.scanning?.enabled"
      id="vulnerabilities"
      :title="t('vulnerabilities')"
      :subtitle="t('vulnerabilitiesSubtitle')"
    >
      <template #content>
        <vulnerability-section />
      </template>
    </df-section-tabs>

    <df-section-tabs
      id="api-keys"
      :title="t('apiKeys')"
      :subtitle="t('apiKeysSubtitle')"
    >
      <template #content>
        <api-keys-section />
      </template>
    </df-section-tabs>

    <df-section-tabs
      id="access-grants"
      :title="t('accessGrants')"
      :subtitle="t('accessGrantsSubtitle')"
    >
      <template #content>
        <access-grants-section />
      </template>
    </df-section-tabs>

    <df-section-tabs
      id="remote-registries"
      :title="t('remoteRegistries')"
      :subtitle="t('remoteRegistriesSubtitle')"
    >
      <template #content>
        <remote-registries-section />
      </template>
    </df-section-tabs>
  </v-container>
</template>

<i18n lang="yaml">
en:
  admin: Administration
  vulnerabilities: Vulnerabilities
  vulnerabilitiesSubtitle: Fleet-wide overview of npm artefact vulnerability scans.
  apiKeys: API keys
  apiKeysSubtitle: Upload keys let external services push artefacts to the registry.
  accessGrants: Access grants
  accessGrantsSubtitle: Authorize accounts to download registry resources visible to them. Visibility is controlled separately on each artefact (public or restricted); a grant here enables the actual download of the artefacts the account can see.
  remoteRegistries: Remote registries
  remoteRegistriesSubtitle: Mirror artefacts locally by syncing from other registries.
fr:
  admin: Administration
  vulnerabilities: "Vulnérabilités"
  vulnerabilitiesSubtitle: "Synthèse des analyses de vulnérabilités des artefacts npm du parc."
  apiKeys: Clés API
  apiKeysSubtitle: Les clés de téléversement permettent aux services externes de téléverser des artefacts dans le registre.
  accessGrants: Accès accordés
  accessGrantsSubtitle: Autoriser des comptes à télécharger les ressources du registre qui leur sont visibles. La visibilité est contrôlée séparément sur chaque artefact (public ou restreint) ; un accès accordé ici permet ensuite le téléchargement effectif des artefacts auxquels le compte a accès.
  remoteRegistries: Registres distants
  remoteRegistriesSubtitle: Synchronisez des artefacts depuis d'autres registres pour les mettre en miroir localement.
</i18n>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import ApiKeysSection from '~/components/admin/api-keys-section.vue'
import AccessGrantsSection from '~/components/admin/access-grants-section.vue'
import RemoteRegistriesSection from '~/components/admin/remote-registries-section.vue'
import VulnerabilitySection from '~/components/admin/vulnerability-section.vue'

const { t } = useI18n()
const session = useSession()

if (!session.state.user?.adminMode) {
  throw new Error('Admin mode required')
}

usePageBreadcrumbs(() => [
  { text: t('admin') }
])
</script>
