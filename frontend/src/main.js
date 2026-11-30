import { createApp } from "vue";
import { createPinia } from "pinia";

import PrimeVue from "primevue/config";

import App from "./App.vue";
import router from "./router";

import AppPreset from "./theme/preset";
import localeES from "./theme/locale";

import "primeicons/primeicons.css";
import "@fontsource-variable/dm-sans";
import "./style.css";

const app = createApp(App);

app.use(createPinia());

app.use(router);

app.use(PrimeVue, {
  theme: {
    preset: AppPreset,
    options: {
      darkModeSelector: false,
    },
  },
  locale: localeES,
});

app.mount("#app");
