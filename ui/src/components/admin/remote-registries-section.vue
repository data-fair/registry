<template>
  <div class="pa-4">
    <!-- Add remote registry -->
    <v-card class="mb-4">
      <v-card-title>{{ t('addRemote') }}</v-card-title>
      <v-card-text>
        <v-row>
          <v-col
            cols="12"
            sm="3"
          >
            <v-text-field
              v-model="newRemote.name"
              :label="t('name')"
              variant="outlined"
              autocomplete="off"
            />
          </v-col>
          <v-col
            cols="12"
            sm="5"
          >
            <v-text-field
              v-model="newRemote.url"
              :label="t('url')"
              variant="outlined"
              placeholder="https://registry.example.com/registry"
            />
          </v-col>
          <v-col
            cols="12"
            sm="3"
          >
            <!-- Not type=password: Chrome would treat the form as a login form
                 and autofill name + key from its password manager. A masked text
                 field keeps the key hidden without triggering it. -->
            <v-text-field
              v-model="newRemote.apiKey"
              :label="t('apiKey')"
              variant="outlined"
              class="masked-input"
              autocomplete="off"
            />
          </v-col>
          <v-col
            cols="auto"
            class="d-flex align-center"
          >
            <v-btn
              :disabled="!newRemote.name || !newRemote.url || !newRemote.apiKey"
              :loading="addAction.loading.value"
              color="primary"
              variant="flat"
              @click="addAction.execute()"
            >
              {{ t('add') }}
            </v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- List -->
    <v-skeleton-loader
      v-if="registriesFetch.loading.value && !registriesFetch.data.value"
      type="table-tbody"
    />

    <v-alert
      v-else-if="registriesFetch.error.value"
      :text="getErrorMsg(registriesFetch.error.value)"
      type="error"
      variant="outlined"
    />

    <df-layout-empty-state
      v-else-if="registriesFetch.data.value && !registriesFetch.data.value.results.length"
      :icon="mdiServerNetwork"
      :no-data-text="t('noRemotes')"
    />

    <v-card v-else-if="registriesFetch.data.value">
      <v-card-title class="d-flex align-center ga-2">
        {{ t('remoteRegistries') }}
        <span class="text-medium-emphasis text-body-medium">({{ registriesFetch.data.value.count }})</span>
      </v-card-title>
      <v-table density="comfortable">
        <thead>
          <tr>
            <th>{{ t('name') }}</th>
            <th>{{ t('url') }}</th>
            <th>{{ t('apiKey') }}</th>
            <th>{{ t('selections') }}</th>
            <th>{{ t('lastSync') }}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="reg in registriesFetch.data.value.results"
            :key="reg._id"
          >
            <td class="font-weight-medium">
              {{ reg.name }}
            </td>
            <td class="text-medium-emphasis">
              {{ reg._id }}
            </td>
            <td>
              <code>{{ reg.apiKeyShortId }}</code>
            </td>
            <td>{{ reg.selectedArtefacts.length }}</td>
            <td>
              <div
                v-if="reg.syncState === 'running'"
                class="d-flex align-center ga-2"
              >
                <v-chip
                  size="small"
                  color="primary"
                >
                  {{ t('running') }}
                </v-chip>
                <span
                  v-if="reg.syncProgress"
                  class="text-medium-emphasis text-body-medium"
                >{{ reg.syncProgress.done }}/{{ reg.syncProgress.total }}</span>
              </div>
              <template v-else-if="reg.syncState === 'interrupted'">
                <v-chip
                  size="small"
                  color="warning"
                >
                  {{ t('interrupted') }}
                </v-chip>
              </template>
              <div
                v-else-if="reg.lastSyncAt"
                class="d-flex align-center ga-2"
              >
                <v-chip
                  :color="reg.lastSyncStatus === 'success' ? 'success' : 'error'"
                  size="small"
                >
                  {{ t(reg.lastSyncStatus === 'success' ? 'statusSuccess' : 'statusError') }}
                </v-chip>
                {{ dayjs(reg.lastSyncAt).format('L LT') }}
              </div>
              <span
                v-else
                class="text-medium-emphasis"
              >{{ t('neverSynced') }}</span>
            </td>
            <td class="text-right text-no-wrap">
              <v-btn
                :prepend-icon="mdiCog"
                :to="`/admin/remote-registries/${encodeURIComponent(reg._id)}`"
                color="primary"
                size="small"
                variant="text"
              >
                {{ t('manage') }}
              </v-btn>
              <confirm-menu
                :action="deleteAction"
                :target="reg._id"
                :title="t('confirmDeleteTitle')"
                :text="t('confirmDeleteText', { name: reg.name })"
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
                    class="ml-1"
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
  remoteRegistries: Remote registries
  noRemotes: No remote registry.
  addRemote: Add a remote registry
  name: Name
  url: URL
  apiKey: API key
  selections: Selections
  lastSync: Last sync
  neverSynced: Never synced
  running: Running
  interrupted: Interrupted
  statusSuccess: Success
  statusError: Error
  add: Add
  manage: Manage
  delete: Delete
  confirmDeleteTitle: Confirm deletion
  confirmDeleteText: "Delete the remote registry \"{name}\"? The artefacts mirrored locally from it will be unlocked but not deleted."
fr:
  remoteRegistries: Registres distants
  noRemotes: Aucun registre distant.
  addRemote: Ajouter un registre distant
  name: Nom
  url: URL
  apiKey: Clé API
  selections: Sélections
  lastSync: Dernière synchronisation
  neverSynced: Jamais synchronisé
  running: En cours
  interrupted: Interrompue
  statusSuccess: Succès
  statusError: Erreur
  add: Ajouter
  manage: Gérer
  delete: Supprimer
  confirmDeleteTitle: Confirmer la suppression
  confirmDeleteText: Supprimer le registre distant « {name} » ? Les artefacts mis en miroir localement depuis ce registre seront déverrouillés mais pas supprimés.
</i18n>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { mdiCog, mdiDelete, mdiServerNetwork } from '@mdi/js'
import { getErrorMsg } from '@data-fair/lib-vue/ui-notif.js'

const { t } = useI18n()
const { dayjs } = useLocaleDayjs()

const newRemote = ref({ name: '', url: '', apiKey: '' })

const registriesFetch = useFetch<{ results: any[], count: number }>(
  `${$apiPath}/v1/remote-registries`,
  { notifError: false }
)

const addAction = useAsyncAction(
  async () => {
    await $fetch('/v1/remote-registries', {
      method: 'POST',
      body: { name: newRemote.value.name, url: newRemote.value.url, apiKey: newRemote.value.apiKey }
    })
    newRemote.value = { name: '', url: '', apiKey: '' }
    registriesFetch.refresh()
  }
)

const deleteAction = useAsyncAction(
  async (id: string) => {
    await $fetch(`/v1/remote-registries/${encodeURIComponent(id)}`, { method: 'DELETE' })
    registriesFetch.refresh()
  }
)
</script>

<style scoped>
.masked-input :deep(input) {
  -webkit-text-security: disc;
}
</style>
