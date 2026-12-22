<script setup>
import AppHeader from './components/AppHeader.vue'
</script>

<template>
  <AppHeader v-if="$route.name && $route.name !== 'login'" />
  <!-- Keeps the list's filters and page while a record is open. -->
  <RouterView v-slot="{ Component }">
    <KeepAlive include="HomeView">
      <component :is="Component" />
    </KeepAlive>
  </RouterView>
</template>
