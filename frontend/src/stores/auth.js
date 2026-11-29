import { defineStore } from "pinia";
import { ref } from "vue";
import http from "../api/http";

export const useAuthStore = defineStore("auth", () => {
  const token = ref(localStorage.getItem("ada_token"));
  const username = ref(localStorage.getItem("ada_username"));
  const displayName = ref(localStorage.getItem("ada_display_name"));
  const role = ref(localStorage.getItem("ada_role"));

  function setSession(newToken, newUsername, newDisplayName, newRole) {
    token.value = newToken;
    username.value = newUsername;
    displayName.value = newDisplayName || newUsername;
    role.value = newRole || "";

    localStorage.setItem("ada_token", token.value);
    localStorage.setItem("ada_username", username.value);
    localStorage.setItem("ada_display_name", displayName.value);
    localStorage.setItem("ada_role", role.value);
  }

  function clearSession() {
    token.value = null;
    username.value = null;
    displayName.value = null;
    role.value = null;

    localStorage.removeItem("ada_token");
    localStorage.removeItem("ada_username");
    localStorage.removeItem("ada_display_name");
    localStorage.removeItem("ada_role");
  }

  async function login(username, password) {
    const { data } = await http.post("/api/auth/login", {
      username,
      password,
    });

    setSession(data.token, data.username, data.displayName, data.role);

    return data;
  }

  return {
    token,
    username,
    displayName,
    role,
    setSession,
    clearSession,
    login,
  };
});
