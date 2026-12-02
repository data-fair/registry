<template>
  <div class="pa-4">
    <!-- Create new upload key -->
    <v-card class="mb-4">
      <v-card-title>{{ t('createKey') }}</v-card-title>
      <v-card-text>
        <v-row>
          <v-col
            cols="12"
            sm="3"
          >
            <v-text-field
              v-model="newKey.name"
              :label="t('name')"
              variant="outlined"
            />
          </v-col>
          <v-col
            cols="12"
            sm="3"
          >
            <v-select
              v-model="newKey.allowedCategory"
              :items="categoryItems"
              :label="t('allowedCategory')"
              variant="outlined"
              clearable
            />
          </v-col>
          <v-col
            cols="12"
            sm="3"
          >
            <v-text-field
              v-model="newKey.allowedNamePrefix"
              :label="t('allowedNamePrefix')"
              variant="outlined"
              clearable
            />
          </v-col>
          <v-col
            cols="12"
            sm="3"
          >
            <v-date-input
              v-model="newKey.expiresAt"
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
              :disabled="!newKey.name"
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

    <v-card v-else-if="keysFetch.data.value">
      <v-card-title class="d-flex align-center ga-2">
        {{ t('existingKeys') }}
        <span class="text-medium-emphasis text-body-medium">({{ keysFetch.data.value.count }})</span>
      </v-card-title>
      <v-table density="comfortable">
        <thead>
          <tr>
            <th>{{ t('prefix') }}</th>
            <th>{{ t('name') }}</th>
            <th>{{ t('allowedCategory') }}</th>
            <th>{{ t('allowedNamePrefix') }}</th>
            <th>{{ t('createdBy') }}</th>
            <th>{{ t('createdAt') }}</th>
            <th>{{ t('expiresAt') }}</th>
            <th>{{ t('lastUsedAt') }}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="key in keysFetch.data.value.results"
            :key="key._id"
            :class="{ 'text-error': key.expiresAt && dayjs(key.expiresAt).isBefore(dayjs()) }"
          >
            <td><code>reg_{{ key.shortId }}</code></td>
            <td>{{ key.name }}</td>
            <td>{{ key.allowedCategory ? categoryLabel(key.allowedCategory, locale) : '—' }}</td>
            <td>{{ key.allowedNamePrefix || '—' }}</td>
            <td>{{ key.createdBy.name || key.createdBy.id }}</td>
            <td>{{ dayjs(key.createdAt).format('L LT') }}</td>
            <td>{{ key.expiresAt ? dayjs(key.expiresAt).format('L LT') : '—' }}</td>
            <td>{{ key.lastUsedAt ? dayjs(key.lastUsedAt).format('L LT') : t('never') }}</td>
            <td class="text-right">
              <v-menu
                :close-on-content-click="false"
                location="start"
              >
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    :icon="mdiDelete"
                    :title="t('delete')"
                    :aria-label="t('delete')"
                    color="error"
                    size="small"
                    variant="text"
                  />
                </template>
                <template #default="{ isActive }">
                  <v-card
                    :title="t('confirmDeleteTitle')"
                    :text="t('confirmDeleteText', { name: key.name })"
                    border
                  >
                    <v-card-actions>
                      <v-spacer />
                      <v-btn @click="isActive.value = false">
                        {{ t('cancel') }}
                      </v-btn>
                      <v-btn
                        :loading="deleteAction.loading.value"
                        color="error"
                        variant="flat"
                        @click="deleteAction.execute(key._id).then(() => { isActive.value = false })"
                      >
                        {{ t('delete') }}
                      </v-btn>
                    </v-card-actions>
                  </v-card>
                </template>
              </v-menu>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>
  </div>
</template>

<i18n lang="yaml">
en:
  createKey: Create upload key
  name: Name
  allowedCategory: Allowed category
  allowedNamePrefix: Allowed name prefix
  create: Create
  keyCreated: "Key created successfully. Copy it now:"
  keyWarning: This key will not be shown again once this message is closed.
  existingKeys: Existing keys
  prefix: Prefix
  createdBy: Created by
  createdAt: Created
  expiresAt: Expires
  lastUsedAt: Last used
  never: Never
  delete: Delete
  cancel: Cancel
  confirmDeleteTitle: Delete this key?
  confirmDeleteText: "The key \"{name}\" will be revoked: uploads using it will be refused."
fr:
  createKey: Créer une clé de téléversement
  name: Nom
  allowedCategory: Catégorie autorisée
  allowedNamePrefix: Préfixe de nom autorisé
  create: Créer
  keyCreated: "Clé créée avec succès. Copiez-la maintenant :"
  keyWarning: Cette clé ne sera plus affichée une fois ce message fermé.
  existingKeys: Clés existantes
  prefix: Préfixe
  createdBy: Créée par
  createdAt: Créée le
  expiresAt: Expiration
  lastUsedAt: Dernière utilisation
  never: Jamais
  delete: Supprimer
  cancel: Annuler
  confirmDeleteTitle: Supprimer cette clé ?
  confirmDeleteText: "La clé « {name} » sera révoquée : les téléversements qui l'utilisent seront refusés."
</i18n>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { mdiDelete } from '@mdi/js'
import { VDateInput } from 'vuetify/components/VDateInput'
import { categoryItems as buildCategoryItems, categoryLabel } from '~/utils/categories'

const { t, locale } = useI18n()
const { dayjs } = useLocaleDayjs()

const categoryItems = computed(() => buildCategoryItems(locale.value))

type NewKey = {
  name: string
  allowedCategory: string | null
  allowedNamePrefix: string | null
  expiresAt: Date | null
}
const newKey = ref<NewKey>({ name: '', allowedCategory: null, allowedNamePrefix: null, expiresAt: null })
const createdKey = ref<string | null>(null)

const keysFetch = useFetch<{ results: any[], count: number }>(
  `${$apiPath}/v1/api-keys?type=upload`
)

const createAction = useAsyncAction(
  async () => {
    const body: Record<string, unknown> = {
      type: 'upload',
      name: newKey.value.name
    }
    if (newKey.value.allowedCategory) body.allowedCategory = newKey.value.allowedCategory
    if (newKey.value.allowedNamePrefix) body.allowedNamePrefix = newKey.value.allowedNamePrefix
    if (newKey.value.expiresAt) {
      const d = new Date(newKey.value.expiresAt)
      d.setHours(23, 59, 59)
      body.expiresAt = d.toISOString()
    }
    const res = await $fetch('/v1/api-keys', { method: 'POST', body })
    createdKey.value = res.key
    newKey.value = { name: '', allowedCategory: null, allowedNamePrefix: null, expiresAt: null }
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
