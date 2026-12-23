<template>
  <v-container data-iframe-height>
    <v-tabs
      v-if="hasGrant"
      v-model="tab"
      class="mb-4"
    >
      <v-tab value="browse">
        {{ t('browse') }}
      </v-tab>
      <v-tab value="keys">
        {{ t('apiKeys') }}
      </v-tab>
    </v-tabs>

    <!-- Browse tab -->
    <template v-if="tab === 'browse'">
      <v-row class="mb-4">
        <v-col
          cols="12"
          sm="6"
          md="4"
        >
          <v-text-field
            v-model="q"
            :append-inner-icon="mdiMagnify"
            :placeholder="t('search')"
            color="primary"
            variant="outlined"
            clearable
          />
        </v-col>
        <v-col
          cols="12"
          sm="4"
          md="3"
        >
          <v-select
            :model-value="category || null"
            :items="categoryOptions"
            :label="t('category')"
            variant="outlined"
            clearable
            @update:model-value="category = $event ?? ''"
          />
        </v-col>
        <v-col cols="auto">
          <v-checkbox
            v-model="showDeprecated"
            :label="t('showDeprecated')"
            color="primary"
          />
        </v-col>
      </v-row>

      <v-skeleton-loader
        v-if="artefactsFetch.loading.value && !artefactsFetch.data.value"
        type="table-tbody"
      />

      <df-layout-fetch-error
        v-else-if="artefactsFetch.error.value"
        :error="artefactsFetch.error.value"
        :retry="artefactsFetch.refresh"
      />

      <df-layout-empty-state
        v-else-if="artefactsFetch.data.value && !artefactsFetch.data.value.results.length"
        :has-search="!!q || !!category"
        :icon="mdiPackageVariantClosed"
        :no-data-text="t('noArtefacts')"
      />

      <v-card v-else-if="artefactsFetch.data.value">
        <v-card-title class="d-flex align-center ga-2">
          {{ t('artefacts') }}
          <span class="text-medium-emphasis text-body-medium">({{ artefactsFetch.data.value.count }})</span>
        </v-card-title>
        <v-table
          density="comfortable"
          hover
        >
          <thead>
            <tr>
              <th style="width: 56px;" />
              <th
                v-for="col in columns"
                :key="col.key"
                class="sortable-th text-no-wrap"
                @click="toggleSort(col.key)"
              >
                {{ col.title }}
                <v-icon
                  v-if="sortField === col.key"
                  :icon="sortDesc ? mdiArrowDown : mdiArrowUp"
                  size="x-small"
                />
              </th>
              <th v-if="adminMode" />
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="artefact in artefactsFetch.data.value.results"
              :key="artefact._id"
            >
              <td>
                <img
                  v-if="artefact.thumbnail"
                  :src="`${$apiPath}/v1/thumbnails/${artefact.thumbnail.id}/data`"
                  :alt="localized(artefact.title, locale) || artefact.name"
                  width="40"
                  height="40"
                  style="object-fit: contain; display: block;"
                >
              </td>
              <td>
                <router-link
                  :to="`/artefacts/${encodeURIComponent(artefact._id)}`"
                  class="artefact-row-link"
                >
                  <strong>{{ localized(artefact.title, locale) || artefact.name }}</strong>
                </router-link>
                <v-chip
                  v-if="adminMode && artefact.origin"
                  size="small"
                  color="primary"
                  class="ml-2"
                >
                  {{ t('mirror') }}
                </v-chip>
                <v-chip
                  v-if="artefact.deprecated"
                  size="small"
                  color="warning"
                  class="ml-2"
                >
                  {{ t('deprecated') }}
                </v-chip>
                <br>
                <span class="text-medium-emphasis text-body-medium">{{ artefact._id }}</span>
              </td>
              <td>
                <v-chip size="small">
                  {{ categoryLabel(artefact.category, locale) }}
                </v-chip>
              </td>
              <td>{{ localized(artefact.group, locale) || '-' }}</td>
              <td>{{ artefact.version || '-' }}</td>
              <td>{{ typeof artefact.size === 'number' ? formatBytes(artefact.size, locale) : '-' }}</td>
              <td v-if="showVulns">
                <v-chip
                  v-if="vulnChip(artefact)"
                  :color="severityColor(vulnChip(artefact)!.severity)"
                  size="small"
                  label
                >
                  {{ t(`${vulnChip(artefact)!.severity}Count`, vulnChip(artefact)!.count) }}
                </v-chip>
                <v-icon
                  v-else-if="artefact.scan?.status === 'error'"
                  :icon="mdiAlertCircle"
                  :title="t('scanError')"
                  color="error"
                  size="small"
                />
                <v-progress-circular
                  v-else-if="artefact.scan?.status === 'pending' || artefact.scan?.status === 'running'"
                  size="16"
                  width="2"
                  indeterminate
                />
                <span
                  v-else
                  class="text-medium-emphasis"
                >—</span>
              </td>
              <td v-if="adminMode">
                <v-icon
                  :icon="artefact.public ? mdiEye : mdiEyeOff"
                  :color="artefact.public ? 'success' : 'warning'"
                  size="small"
                />
              </td>
              <td>{{ artefact.dataUpdatedAt ? dayjs(artefact.dataUpdatedAt).format('L LT') : '-' }}</td>
              <td
                v-if="adminMode"
                class="text-right"
              >
                <v-btn
                  :icon="mdiPencil"
                  :title="t('edit')"
                  :to="`/artefacts/${encodeURIComponent(artefact._id)}`"
                  size="small"
                  variant="text"
                />
              </td>
            </tr>
          </tbody>
        </v-table>

        <v-pagination
          v-if="nbPages > 1"
          v-model="page"
          :length="nbPages"
          class="my-4"
        />
      </v-card>
    </template>

    <!-- API Keys tab -->
    <template v-if="tab === 'keys' && hasGrant">
      <!-- Create new read key -->
      <v-card
        v-if="canManageKeys"
        class="mb-4"
      >
        <v-card-title>{{ t('createKey') }}</v-card-title>
        <v-card-text>
          <v-row>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="newKeyName"
                :label="t('keyName')"
                variant="outlined"
              />
            </v-col>
            <v-col
              cols="12"
              sm="6"
            >
              <v-date-input
                v-model="newKeyExpiresAt"
                :label="t('expiresAt')"
                variant="outlined"
                prepend-icon=""
                clearable
              />
            </v-col>
            <v-col
              cols="auto"
              class="d-flex align-center"
            >
              <v-btn
                :disabled="!newKeyName"
                :loading="createAction.loading.value"
                color="primary"
                variant="flat"
                @click="createAction.execute()"
              >
                {{ t('create') }}
              </v-btn>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>

      <!-- Show newly created key -->
      <v-alert
        v-if="createdKey"
        type="success"
        variant="outlined"
        class="mb-4"
        closable
        @click:close="createdKey = null"
      >
        <div class="font-weight-bold mb-1">
          {{ t('keyCreated') }}
        </div>
        <code class="d-block pa-2 bg-surface">{{ createdKey }}</code>
        <div class="text-body-medium mt-1">
          {{ t('keyWarning') }}
        </div>
      </v-alert>

      <!-- Key list -->
      <v-skeleton-loader
        v-if="keysFetch.loading.value && !keysFetch.data.value"
        type="table-tbody"
      />

      <v-alert
        v-else-if="keysFetch.error.value"
        :text="getErrorMsg(keysFetch.error.value)"
        type="error"
        variant="outlined"
      />

      <df-layout-empty-state
        v-else-if="keysFetch.data.value && !keysFetch.data.value.results.length"
        :icon="mdiKeyOutline"
        :no-data-text="t('noKeys')"
      />

      <v-card v-else-if="keysFetch.data.value">
        <v-card-title class="d-flex align-center ga-2">
          {{ t('existingKeys') }}
          <span class="text-medium-emphasis text-body-medium">({{ keysFetch.data.value.count }})</span>
        </v-card-title>
        <v-table density="comfortable">
          <thead>
            <tr>
              <th>{{ t('keyName') }}</th>
              <th>{{ t('createdAt') }}</th>
              <th>{{ t('expiresAt') }}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="key in keysFetch.data.value.results"
              :key="key._id"
              :class="{ 'text-error': key.expiresAt && dayjs(key.expiresAt).isBefore(dayjs()) }"
            >
              <td>{{ key.name }}</td>
              <td>{{ dayjs(key.createdAt).format('L LT') }}</td>
              <td>{{ key.expiresAt ? dayjs(key.expiresAt).format('L LT') : '—' }}</td>
              <td class="text-right">
                <confirm-menu
                  v-if="canManageKeys"
                  :action="deleteAction"
                  :target="key._id"
                  :title="t('confirmDeleteTitle')"
                  :text="t('confirmDeleteText', { name: key.name })"
                  :yes-text="t('delete')"
                  location="start"
                >
                  <template #activator="{ props }">
                    <v-btn
                      v-bind="props"
                      :icon="mdiDelete"
                      :title="t('delete')"
                      :aria-label="t('delete')"
                      color="warning"
                      size="small"
                      variant="text"
                    />
                  </template>
                </confirm-menu>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card>
    </template>
  </v-container>
</template>

<i18n lang="yaml">
en:
  browse: Browse
  apiKeys: API keys
  search: Search
  category: Category
  group: Group
  name: Name
  version: Version
  size: Size
  vulns: Vulnerabilities
  scanError: Scan failed
  criticalCount: "{n} critical | {n} critical"
  highCount: "{n} high | {n} high"
  mediumCount: "{n} medium | {n} medium"
  lowCount: "{n} low | {n} low"
  unknownCount: "{n} unknown | {n} unknown"
  visibility: Visibility
  mirror: Mirror
  deprecated: Deprecated
  showDeprecated: Show deprecated versions
  dataUpdatedAt: Data updated
  artefacts: Artefacts
  artefactsCount: "{n} artefact | {n} artefacts"
  noArtefacts: No artefact.
  edit: Edit
  createKey: Create read key
  keyName: Key name
  create: Create
  keyCreated: "Key created successfully. Copy it now:"
  keyWarning: This key will not be shown again once this message is closed.
  existingKeys: Existing keys
  noKeys: No read key.
  createdAt: Created
  expiresAt: Expires
  delete: Delete
  confirmDeleteTitle: Delete this key?
  confirmDeleteText: "The key \"{name}\" will be revoked: requests using it will be refused."
fr:
  browse: Parcourir
  apiKeys: "Clés API"
  search: Rechercher
  category: "Catégorie"
  group: Groupe
  name: Nom
  version: Version
  size: Taille
  vulns: "Vulnérabilités"
  scanError: "Échec de l'analyse"
  criticalCount: "{n} critique | {n} critiques"
  highCount: "{n} élevée | {n} élevées"
  mediumCount: "{n} moyenne | {n} moyennes"
  lowCount: "{n} faible | {n} faibles"
  unknownCount: "{n} inconnue | {n} inconnues"
  visibility: "Visibilité"
  mirror: Miroir
  deprecated: "Déprécié"
  showDeprecated: "Afficher les versions dépréciées"
  dataUpdatedAt: "Données mises à jour"
  artefacts: Artefacts
  artefactsCount: "{n} artefact | {n} artefacts"
  noArtefacts: Aucun artefact.
  edit: Modifier
  createKey: "Créer une clé de lecture"
  keyName: "Nom de la clé"
  create: "Créer"
  keyCreated: "Clé créée avec succès. Copiez-la maintenant :"
  keyWarning: Cette clé ne sera plus affichée une fois ce message fermé.
  existingKeys: "Clés existantes"
  noKeys: Aucune clé de lecture.
  createdAt: Créée le
  expiresAt: Expiration
  delete: Supprimer
  confirmDeleteTitle: Supprimer cette clé ?
  confirmDeleteText: "La clé « {name} » sera révoquée : les requêtes qui l'utilisent seront refusées."
</i18n>

<script setup lang="ts">
import type { Artefact } from '#api/types'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { mdiMagnify, mdiArrowUp, mdiArrowDown, mdiPencil, mdiDelete, mdiEye, mdiEyeOff, mdiAlertCircle, mdiKeyOutline, mdiPackageVariantClosed } from '@mdi/js'
import { getErrorMsg } from '@data-fair/lib-vue/ui-notif.js'
import { VDateInput } from 'vuetify/components/VDateInput'
// Explicit import (rather than the src/utils auto-import) so the helpers resolve
// reliably even before the dev server's auto-import scan picks up severity.ts.
import { severityColor, worstSeverity } from '~/utils/severity'
import { contentLocale, localized } from '~/utils/localized'

const { t, locale } = useI18n()
const session = useSession()
const { dayjs } = useLocaleDayjs()

const adminMode = computed(() => !!session.state.user?.adminMode)

// The Vulns column + sort are admin-only and only meaningful when scanning is
// enabled on this deployment. Scan data is already stripped server-side for
// non-admins, and the list endpoint only honors sort=vulnerabilities for admins.
const showVulns = computed(() => adminMode.value && !!$uiConfig.scanning?.enabled)
const vulnChip = (artefact: Artefact) => worstSeverity(artefact.scan?.summary)

// Read keys can only be managed by an admin of the owner account: a user for
// their own account, or an organization admin at the organization root (a
// department session does not qualify). Mirrors the API permission check.
const canManageKeys = computed(() => {
  if (session.state.user?.adminMode) return true
  const account = session.state.account
  if (!account) return false
  if (account.type === 'user') return true
  return !account.department && session.state.accountRole === 'admin'
})

// --- Grant check ---
const hasGrant = ref(false)
if (session.state.account) {
  $fetch('/v1/access-grants/me').then(() => { hasGrant.value = true }).catch(() => {})
}

const tab = ref('browse')

// --- Browse tab state ---
const q = useStringSearchParam('q')
const category = useStringSearchParam('category')
// Server-side sort, kept in the `sort` search param (`-` prefix = descending)
// so it survives reloads and can be shared. Empty = the API's default order,
// shown with no indicator. Dates, sizes and vulnerability counts read better
// descending first, text columns ascending.
const sort = useStringSearchParam('sort')
const sortDesc = computed(() => sort.value.startsWith('-'))
const sortField = computed(() => sortDesc.value ? sort.value.slice(1) : sort.value)
const descFirst = new Set(['dataUpdatedAt', 'size', 'vulnerabilities'])
// Three clicks on a header: natural direction, reverse, back to the default.
const toggleSort = (key: string) => {
  const natural = descFirst.has(key)
  if (sortField.value !== key) {
    sort.value = (natural ? '-' : '') + key
  } else if (sortDesc.value === natural) {
    sort.value = (natural ? '' : '-') + key
  } else {
    sort.value = ''
  }
}
const columns = computed(() => [
  { key: 'name', title: t('name') },
  { key: 'category', title: t('category') },
  { key: `group.${contentLocale(locale.value)}`, title: t('group') },
  { key: 'version', title: t('version') },
  { key: 'size', title: t('size') },
  ...(showVulns.value ? [{ key: 'vulnerabilities', title: t('vulns') }] : []),
  ...(adminMode.value ? [{ key: 'public', title: t('visibility') }] : []),
  { key: 'dataUpdatedAt', title: t('dataUpdatedAt') }
])
const showDeprecated = ref(false)
const pageSize = 20
const page = ref(1)

// a filter restarts from the first page, or a short result would look empty
watch([q, category, showDeprecated], () => { page.value = 1 })

const categoryOptions = computed(() => categoryItems(locale.value))

const fetchParams = computed(() => ({
  size: pageSize,
  skip: (page.value - 1) * pageSize,
  ...(sort.value ? { sort: sort.value } : {}),
  ...(q.value ? { q: q.value } : {}),
  ...(category.value ? { category: category.value } : {}),
  ...(showDeprecated.value ? { includeDeprecated: true } : {})
}))

const artefactsFetch = useFetch<{ results: Artefact[], count: number }>(
  `${$apiPath}/v1/artefacts`,
  { query: fetchParams, notifError: false }
)

const nbPages = computed(() => {
  if (!artefactsFetch.data.value) return 0
  return Math.ceil(artefactsFetch.data.value.count / pageSize)
})

// Forward a breadcrumb to the integrating shell (data-fair) so the Registry tab
// is never left with an empty trail — mirrors the count breadcrumb that the
// processings/catalogs list pages emit.
usePageBreadcrumbs(() => [
  { text: artefactsFetch.data.value ? t('artefactsCount', artefactsFetch.data.value.count) : t('artefacts') }
])

// --- API Keys tab state ---
const newKeyName = ref('')
const newKeyExpiresAt = ref<Date | null>(null)
const createdKey = ref<string | null>(null)

const keysFetch = useFetch<{ results: any[], count: number }>(
  () => hasGrant.value ? `${$apiPath}/v1/api-keys` : null,
  { notifError: false }
)

const createAction = useAsyncAction(
  async () => {
    const account = session.state.account!
    const body: Record<string, unknown> = {
      type: 'read',
      name: newKeyName.value,
      // owner accepts only type/id/name — sending the whole session account
      // (which also carries department fields) would be rejected by the schema.
      owner: { type: account.type, id: account.id, name: account.name }
    }
    if (newKeyExpiresAt.value) {
      const d = new Date(newKeyExpiresAt.value)
      d.setHours(23, 59, 59)
      body.expiresAt = d.toISOString()
    }
    const res = await $fetch('/v1/api-keys', { method: 'POST', body })
    createdKey.value = res.key
    newKeyName.value = ''
    newKeyExpiresAt.value = null
    keysFetch.refresh()
  }
)

const deleteAction = useAsyncAction(
  async (id: string) => {
    await $fetch(`/v1/api-keys/${id}`, { method: 'DELETE' })
    keysFetch.refresh()
  }
)
</script>

<style scoped>
.artefact-row-link {
  color: inherit;
  text-decoration: none;
}
.sortable-th {
  cursor: pointer;
  user-select: none;
}
</style>
