import { createRouter, createWebHistory } from "vue-router";

import LoginView from "../views/LoginView/LoginView.vue";
import DashboardView from "../views/DashboardView/DashboardView.vue";
import IssueDetailView from "../views/IssueDetailView/IssueDetailView.vue";

import AppLayout from "../layouts/AppLayout.vue";
import { useAuthStore } from "../stores/auth";

const router = createRouter({
  history: createWebHistory(),

  routes: [
    {
      path: "/",
      redirect: "/dashboard",
    },
    {
      path: "/login",
      name: "login",
      component: LoginView,
    },
    {
      path: "/",
      component: AppLayout,
      meta: { requiresAuth: true },
      children: [
        {
          path: "dashboard",
          name: "dashboard",
          component: DashboardView,
        },
        {
          path: "issues/:id",
          name: "issue-detail",
          component: IssueDetailView,
        },
      ],
    },
  ],

  scrollBehavior() {
    return { top: 0 };
  },
});

router.beforeEach((to) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.token) {
    return { name: "login" };
  }

  if (to.name === "login" && authStore.token) {
    return { name: "dashboard" };
  }
});

export default router;
