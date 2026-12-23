<template>
  <v-menu
    v-model="menu"
    :close-on-content-click="false"
    :location="location"
  >
    <template #activator="{ props }">
      <slot
        :props="props"
        name="activator"
      />
    </template>
    <v-card
      :title="title"
      :text="text"
      max-width="500"
    >
      <v-card-actions>
        <v-spacer />
        <v-btn
          variant="text"
          @click="menu = false"
        >
          {{ t('cancel') }}
        </v-btn>
        <v-btn
          :loading="action.loading.value"
          color="warning"
          variant="flat"
          @click="confirm"
        >
          {{ yesText }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-menu>
</template>

<i18n lang="yaml">
en:
  cancel: Cancel
fr:
  cancel: Annuler
</i18n>

<script setup lang="ts">
import type { Ref } from 'vue'
import type { VMenu } from 'vuetify/components'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

// the object returned by useAsyncAction: its loading shows on the confirm button, an error keeps the menu open
type ConfirmAction = {
  execute: (...args: any[]) => Promise<unknown>
  loading: Readonly<Ref<boolean>>
  error: Readonly<Ref<string | undefined>>
}

const { action, target, location = 'bottom' } = defineProps<{
  action: ConfirmAction
  /** Passed to the action: the id of the row, in a table. */
  target?: string
  title: string
  text: string
  yesText: string
  location?: VMenu['location']
}>()

const { t } = useI18n()
const menu = ref(false)

const confirm = async () => {
  await action.execute(target)
  if (!action.error.value) menu.value = false
}
</script>
