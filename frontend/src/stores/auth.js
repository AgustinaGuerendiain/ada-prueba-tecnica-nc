import { defineStore } from "pinia";
import { ref } from "vue";
import http from "../api/http";

export const useAuthStore = defineStore("auth", () => {
  const token = ref(localStorage.getItem("ada_token") || "");
  const username = ref(localStorage.getItem("ada_username") || "");

  function setSession(newToken, newUsername) {
    token.value = newToken;
    username.value = newUsername;
    localStorage.setItem("ada_token", newToken);
    localStorage.setItem("ada_username", newUsername);
  }

  function clearSession() {
    token.value = "";
    username.value = "";
    localStorage.removeItem("ada_token");
    localStorage.removeItem("ada_username");
  }

  async function login(username, password) {
    const { data } = await http.post("/api/auth/login", {
      username,
      password,
    });

    setSession(data.token, data.username);
  }

  return { token, username, setSession, clearSession, login };
});
