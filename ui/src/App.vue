<template>
  <v-app>
    <v-main>
      <default-layout />
      <df-ui-notif />
    </v-main>
  </v-app>
</template>

<script lang="ts" setup>

const session = useSession()

watchEffect(() => { document.documentElement.lang = session.lang.value ?? 'fr' })
</script>

<style>
html {
  overflow-y: auto;
}
</style>
