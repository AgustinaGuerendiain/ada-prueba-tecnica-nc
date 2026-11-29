<template>
  <header class="app-header">
    <div class="app-header__container">
      <RouterLink
        :to="{ name: 'dashboard' }"
        class="app-header__brand"
        aria-label="ADA Preverisk, ir al inicio"
      >
        <span class="app-header__logo">ADA</span>
        <span class="app-header__separator"></span>
        <span class="app-header__company">PREVERISK</span>
      </RouterLink>

      <button
        type="button"
        class="app-header__user"
        aria-label="Menú de usuario"
        aria-haspopup="menu"
        aria-controls="user_menu"
        :aria-expanded="menuOpen"
        @click="toggleMenu"
      >
        <Avatar :label="initials" shape="circle" class="app-header__avatar" />

        <span class="app-header__user-info">
          <span class="app-header__name">
            {{ userName }}
          </span>

          <span v-if="roleLabel" class="app-header__role">
            {{ roleLabel }}
          </span>
        </span>

        <i class="pi pi-chevron-down" aria-hidden="true"></i>
      </button>

      <Menu
        id="user_menu"
        ref="menu"
        :model="menuItems"
        popup
        @show="menuOpen = true"
        @hide="menuOpen = false"
      >
        <template #start>
          <div class="user-menu__info">
            <strong>{{ userName }}</strong>

            <span v-if="roleLabel">
              {{ roleLabel }}
            </span>
          </div>
        </template>
      </Menu>
    </div>
  </header>
</template>

<script setup>
import { ref, computed } from "vue";
import { RouterLink, useRouter } from "vue-router";

import Avatar from "primevue/avatar";
import Menu from "primevue/menu";

import { useAuthStore } from "../../stores/auth";
import { ROLE_LABELS } from "../../constants/roles";

const authStore = useAuthStore();
const router = useRouter();

const menu = ref(null);
const menuOpen = ref(false);

const userName = computed(
  () => authStore.displayName || authStore.username || "Usuario",
);

const roleLabel = computed(() => ROLE_LABELS[authStore.role] ?? "");

const initials = computed(() =>
  userName.value
    .split(/[\s.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase(),
);

function toggleMenu(event) {
  menu.value?.toggle(event);
}

function handleLogout() {
  authStore.clearSession();
  router.replace({ name: "login" });
}

const menuItems = [
  { separator: true },
  {
    label: "Cerrar sesión",
    icon: "pi pi-sign-out",
    command: handleLogout,
  },
];
</script>

<style src="./AppHeader.css" scoped></style>
