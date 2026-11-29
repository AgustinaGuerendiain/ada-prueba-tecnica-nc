<template>
  <main class="login">
    <section class="login__brand">
      <div class="login__identity">
        <h1>ADA</h1>
        <span>PREVERISK</span>
        <p>Gestión de no conformidades</p>
      </div>
    </section>

    <section class="login__content">
      <Card class="login__container">
        <template #title>Bienvenido</template>

        <template #subtitle> Accede a tu cuenta para continuar </template>

        <template #content>
          <form class="login__form" @submit.prevent="handleLogin">
            <label for="username">Usuario</label>
            <InputText
              id="username"
              v-model="username"
              autocomplete="username"
              required
              fluid
            />

            <label for="password">Contraseña</label>
            <Password
              inputId="password"
              v-model="password"
              :feedback="false"
              toggleMask
              autocomplete="current-password"
              required
              fluid
            />

            <div class="login__feedback">
              <Message
                v-if="error"
                severity="error"
                variant="outlined"
                size="small"
              >
                <template #icon>
                  <i class="pi pi-exclamation-triangle" aria-hidden="true"></i>
                </template>
                {{ error }}
              </Message>
            </div>

            <Button
              type="submit"
              label="Iniciar sesión"
              :loading="loading"
              :disabled="loading"
              fluid
            />
          </form>
        </template>
      </Card>
    </section>
  </main>
</template>

<script setup>
import { ref, watch } from "vue";
import { useRouter } from "vue-router";

import { useAuthStore } from "../../stores/auth";

import Card from "primevue/card";
import InputText from "primevue/inputtext";
import Password from "primevue/password";
import Button from "primevue/button";
import Message from "primevue/message";

const username = ref("");
const password = ref("");
const authStore = useAuthStore();
const router = useRouter();

const loading = ref(false);
const error = ref("");

watch([username, password], () => {
  if (error.value === "Usuario o contraseña incorrectos") {
    error.value = "";
  }
});

async function handleLogin() {
  if (loading.value) return;

  loading.value = true;
  error.value = "";

  try {
    await authStore.login(username.value, password.value);
    await router.push({ name: "dashboard" });
  } catch (err) {
    error.value =
      err.response?.status === 401
        ? "Usuario o contraseña incorrectos"
        : "No se pudo iniciar sesión. Inténtalo de nuevo.";
  } finally {
    loading.value = false;
  }
}
</script>

<style src="../LoginView/LoginView.css" scoped></style>
