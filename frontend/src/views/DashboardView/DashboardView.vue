<template>
  <main class="dashboard">
    <div class="dashboard__heading">
      <h1>Cuadro de mando</h1>
      <p>Seguimiento y gestión de no conformidades</p>
    </div>

    <p v-if="loading">Cargando...</p>
    <p v-else-if="error">{{ error }}</p>

    <template v-else>
      <DashboardFilters
        :hotels="hotels"
        v-model:selectedHotel="selectedHotel"
        v-model:selectedSection="selectedSection"
        v-model:selectedDateRange="selectedDateRange"
        @reset="resetGlobalFilters"
      />

      <DashboardKpis
        :totalIssues="totalIssues"
        :openIssues="openIssues"
        :inProgressIssues="inProgressIssues"
        :closedIssues="closedIssues"
        :overdueIssues="overdueIssues"
        :criticalIssues="criticalIssues"
        :activeKpi="activeKpi"
        @select="handleKpiSelect"
      />

      <section
        ref="issuesSection"
        class="dashboard__issues"
        aria-labelledby="issues-heading"
      >
        <div class="dashboard__issues-heading">
          <h2 id="issues-heading">No conformidades</h2>

          <span aria-live="polite">
            {{ filteredIssues.length }} resultados
          </span>
        </div>

        <IssuesListFilters
          v-model:selectedStatuses="selectedStatuses"
          v-model:selectedPriority="selectedPriority"
          v-model:searchQuery="searchQuery"
          v-model:onlyOverdue="onlyOverdue"
          :onlyClosed="onlyClosed"
          @reset="resetListFilters"
        />

        <IssuesTable :issues="filteredIssues" />
      </section>
    </template>
  </main>
</template>

<script setup>
defineOptions({
  name: "DashboardView",
});

import { ref, nextTick } from "vue";

import { useDashboardData } from "../../composables/useDashboardData";
import { useIssueFilters } from "../../composables/useIssueFilters";

import DashboardFilters from "../../components/DashboardFilters/DashboardFilters.vue";
import DashboardKpis from "../../components/DashboardKpis/DashboardKpis.vue";
import IssuesListFilters from "../../components/IssuesListFilters/IssuesListFilters.vue";
import IssuesTable from "../../components/IssuesTable/IssuesTable.vue";

const { issues, hotels, loading, error } = useDashboardData();

const {
  selectedHotel,
  selectedSection,
  selectedDateRange,
  selectedStatuses,
  selectedPriority,
  searchQuery,
  onlyOverdue,
  onlyClosed,
  activeKpi,
  totalIssues,
  openIssues,
  inProgressIssues,
  closedIssues,
  overdueIssues,
  criticalIssues,
  filteredIssues,
  selectKpi,
  resetGlobalFilters,
  resetListFilters,
} = useIssueFilters(issues);

const issuesSection = ref(null);

async function handleKpiSelect(kpi) {
  const wasActive = activeKpi.value === kpi;

  selectKpi(kpi);

  if (!wasActive && window.matchMedia("(max-width: 1023px)").matches) {
    await nextTick();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    issuesSection.value?.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth",
      block: "start",
    });
  }
}
</script>

<style src="./DashboardView.css" scoped></style>
