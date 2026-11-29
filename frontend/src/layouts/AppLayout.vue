<template>
  <div class="app-layout">
    <AppHeader />

    <RouterView v-slot="{ Component }">
      <KeepAlive include="DashboardView">
        <component :is="Component" />
      </KeepAlive>
    </RouterView>
  </div>
</template>

<script setup>
import { RouterView } from "vue-router";
import AppHeader from "../components/AppHeader/AppHeader.vue";
</script>
