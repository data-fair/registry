<template>
  <!-- App bar with brand + breadcrumb. Hidden when embedded: an integrating
       parent frame provides its own chrome and receives the breadcrumb trail
       via postMessage (lib-vue's setBreadcrumbs). -->
  <v-app-bar
    v-if="!inIframe"
    density="comfortable"
  >
    <router-link
      to="/"
      class="text-title-large text-decoration-none mx-4"
      style="color: inherit; white-space: nowrap; flex: 0 0 auto;"
    >
      @data-fair/registry
    </router-link>
    <v-breadcrumbs
      v-if="items.length"
      :items="items"
      density="compact"
    />
    <v-spacer />
    <!-- Full-height flat admin button, as in simple-directory's app bar. -->
    <v-toolbar-items v-if="session.state.user?.adminMode">
      <v-btn
        :prepend-icon="mdiCog"
        variant="flat"
        color="admin"
        to="/admin"
      >
        {{ t('admin') }}
      </v-btn>
    </v-toolbar-items>
    <df-personal-menu dark-mode-switch />
  </v-app-bar>
  <RouterView />
</template>

<i18n lang="yaml">
en:
  admin: Administration
fr:
  admin: Administration
</i18n>

<script lang="ts" setup>
import { useI18n } from 'vue-i18n'
import { mdiCog } from '@mdi/js'
import inIframe from '@data-fair/frame/lib/utils/in-iframe.js'
import { breadcrumbs } from '@data-fair/lib-vue/breadcrumbs.js'

const { t } = useI18n()
const session = useSession()
// the trail holds paths of the data-fair back-office, which embeds this UI under /admin/registry
const items = computed(() => breadcrumbs.value.map(({ text, to }) => ({
  title: text,
  to: to?.replace(/^\/admin\/registry/, ''),
  disabled: !to
})))
</script>
