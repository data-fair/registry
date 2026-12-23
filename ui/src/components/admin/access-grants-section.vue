<template>
  <div class="pa-4">
    <!-- Grant access -->
    <v-card class="mb-4">
      <v-card-title>{{ t('grantAccess') }}</v-card-title>
      <v-card-text>
        <v-row>
          <v-col
            cols="12"
            sm="8"
          >
            <v-autocomplete
              v-model="selectedAccount"
              v-model:search="accountSearch"
              :items="accountItems"
              :item-props="accountItemProps"
              :loading="accountsFetch.loading.value"
              :label="t('searchAccount')"
              :no-data-text="t('noAccounts')"
              item-title="title"
              item-value="key"
              variant="outlined"
              return-object
              no-filter
              clearable
            />
          </v-col>
          <v-col
            cols="auto"
            class="d-flex align-center"
          >
            <v-btn
              :disabled="!selectedAccount"
              :loading="grantAction.loading.value"
              color="primary"
              variant="flat"
              @click="grantAction.execute()"
            >
              {{ t('grant') }}
            </v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- Grant list -->
    <v-skeleton-loader
      v-if="grantsFetch.loading.value && !grantsFetch.data.value"
      type="table-tbody"
    />

    <v-alert
      v-else-if="grantsFetch.error.value"
      :text="getErrorMsg(grantsFetch.error.value)"
      type="error"
      variant="outlined"
    />

    <df-layout-empty-state
      v-else-if="grantsFetch.data.value && !grantsFetch.data.value.results.length"
      :icon="mdiAccountKeyOutline"
      :no-data-text="t('noGrants')"
    />

    <v-card v-else-if="grantsFetch.data.value">
      <v-card-title class="d-flex align-center ga-2">
        {{ t('existingGrants') }}
        <span class="text-medium-emphasis text-body-medium">({{ grantsFetch.data.value.count }})</span>
      </v-card-title>
      <v-table density="comfortable">
        <thead>
          <tr>
            <th>{{ t('account') }}</th>
            <th>{{ t('grantedBy') }}</th>
            <th>{{ t('grantedAt') }}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="grant in grantsFetch.data.value.results"
            :key="grant._id"
          >
            <td>
              <div class="d-flex align-center ga-2">
                <!-- plain img: v-img's lazy sizing never settles inside a table cell -->
                <v-avatar size="28">
                  <img
                    :src="avatarUrl(grant.account)"
                    alt=""
                    width="28"
                    height="28"
                  >
                </v-avatar>
                <v-chip size="small">
                  {{ t(grant.account.type === 'organization' ? 'organization' : 'user') }}
                </v-chip>
                <span>{{ grant.account.name || grant.account.id }}</span>
                <span
                  v-if="grant.account.name"
                  class="text-medium-emphasis text-body-medium"
                >{{ grant.account.id }}</span>
              </div>
            </td>
            <td>{{ grant.grantedBy.name || grant.grantedBy.id }}</td>
            <td>{{ dayjs(grant.grantedAt).format('L LT') }}</td>
            <td class="text-right">
              <confirm-menu
                :action="revokeAction"
                :target="grant._id"
                :title="t('confirmRevokeTitle')"
                :text="t('confirmRevokeText', { name: grant.account.name || grant.account.id })"
                :yes-text="t('revoke')"
                location="start"
              >
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    :icon="mdiDelete"
                    :title="t('revoke')"
                    :aria-label="t('revoke')"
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
  </div>
</template>

<i18n lang="yaml">
en:
  grantAccess: Grant access
  searchAccount: Search for an account
  noAccounts: No account found
  grant: Grant
  existingGrants: Existing grants
  noGrants: No access granted.
  account: Account
  grantedBy: Granted by
  grantedAt: Granted
  organization: Organization
  user: User
  revoke: Revoke
  confirmRevokeTitle: Revoke this access?
  confirmRevokeText: "\"{name}\" will no longer be able to download artefacts."
fr:
  grantAccess: Accorder l'accès
  searchAccount: Rechercher un compte
  noAccounts: Aucun compte trouvé
  grant: Accorder
  existingGrants: Accès accordés
  noGrants: Aucun accès accordé.
  account: Compte
  grantedBy: Accordé par
  grantedAt: Accordé le
  organization: Organisation
  user: Utilisateur
  revoke: Révoquer
  confirmRevokeTitle: Révoquer cet accès ?
  confirmRevokeText: "« {name} » ne pourra plus télécharger d'artefacts."
</i18n>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { mdiAccountKeyOutline, mdiDelete } from '@mdi/js'
import { getErrorMsg } from '@data-fair/lib-vue/ui-notif.js'
import { $sdUrl } from '~/context'

type AccountItem = { type: string, id: string, name: string, title: string, key: string }

const { t } = useI18n()
const { dayjs } = useLocaleDayjs()

// --- account search (simple-directory, same endpoint as the privateAccess form) ---
const selectedAccount = ref<AccountItem | null>(null)
const accountSearch = ref('')
const debouncedSearch = ref('')
let searchTimer: ReturnType<typeof setTimeout> | undefined
watch(accountSearch, (value) => {
  // Selecting an item sets the search text to its title — don't re-query for it.
  if (selectedAccount.value && value === selectedAccount.value.title) return
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => { debouncedSearch.value = value ?? '' }, 250)
})

const accountsFetch = useFetch<{ results: { type: string, id: string, name: string }[] }>(
  computed(() => {
    const params = new URLSearchParams({ size: '20' })
    if (debouncedSearch.value) params.set('q', debouncedSearch.value)
    return `${$sdUrl}/api/accounts?${params}`
  })
)

const accountItems = computed<AccountItem[]>(() =>
  (accountsFetch.data.value?.results ?? []).map((a) => ({
    type: a.type,
    id: a.id,
    name: a.name,
    title: `${a.name} (${a.id})`,
    key: `${a.type}:${a.id}`
  }))
)

// simple-directory serves an avatar for every account (initials fallback),
// so the picker and the table show the same face as the rest of the stack.
const avatarUrl = (account: { type: string, id: string }) =>
  `${$sdUrl}/api/avatars/${account.type}/${account.id}/avatar.png`

const accountItemProps = (item: AccountItem) => ({
  title: item.name,
  subtitle: `${item.id} · ${t(item.type === 'organization' ? 'organization' : 'user')}`,
  prependAvatar: avatarUrl(item)
})

const grantsFetch = useFetch<{ results: any[], count: number }>(
  `${$apiPath}/v1/access-grants`,
  { notifError: false }
)

const grantAction = useAsyncAction(
  async () => {
    if (!selectedAccount.value) return
    await $fetch('/v1/access-grants', {
      method: 'POST',
      body: {
        account: {
          type: selectedAccount.value.type,
          id: selectedAccount.value.id,
          name: selectedAccount.value.name
        }
      }
    })
    selectedAccount.value = null
    accountSearch.value = ''
    grantsFetch.refresh()
  }
)

const revokeAction = useAsyncAction(
  async (id: string) => {
    await $fetch(`/v1/access-grants/${id}`, { method: 'DELETE' })
    grantsFetch.refresh()
  }
)
</script>
