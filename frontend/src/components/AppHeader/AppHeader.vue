<template>
  <header class="app-header">
    <div class="app-header__brand">
      <span class="app-header__logo">ADA</span>
      <span class="app-header__company">PREVERISK</span>
    </div>

    <Button
      class="app-header__user"
      variant="text"
      aria-label="Menú de usuario"
      aria-haspopup="true"
      aria-controls="user_menu"
      @click="toggleMenu"
    >
      <Avatar :label="initials" shape="circle" class="app-header__avatar" />

      <span class="app-header__username">
        {{ authStore.username }}
      </span>

      <i class="pi pi-chevron-down" aria-hidden="true"></i>
    </Button>

    <Menu ref="menu" id="user_menu" :model="menuItems" :popup="true" />
  </header>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import Button from "primevue/button";
import Menu from "primevue/menu";

import Avatar from "primevue/avatar";
import { useAuthStore } from "../../stores/auth";

const authStore = useAuthStore();

const router = useRouter();
const menu = ref(null);

const menuItems = [
  {
    label: "Mi perfil",
    icon: "pi pi-user",
    disabled: true,
  },
  {
    separator: true,
  },
  {
    label: "Cerrar sesión",
    icon: "pi pi-sign-out",
    command: handleLogout,
  },
];

const initials = computed(() =>
  authStore.username
    .split(".")
    .map((part) => part[0])
    .join("")
    .toUpperCase(),
);

function toggleMenu(event) {
  menu.value.toggle(event);
}

function handleLogout() {
  authStore.clearSession();
  router.replace({ name: "login" });
}
</script>

<style src="./AppHeader.css" scoped></style>
