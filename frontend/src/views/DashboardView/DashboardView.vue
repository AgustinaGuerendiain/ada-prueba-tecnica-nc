<template>
  <main class="dashboard">
    <header class="dashboard__heading">
      <h1>Gestión de no conformidades</h1>
    </header>

    <!-- Cargando -->
    <div
      v-if="loading"
      class="dashboard__loading"
      role="status"
      aria-label="Cargando no conformidades"
    >
      <Skeleton height="100px" />
      <Skeleton height="260px" />
      <Skeleton height="300px" />
    </div>

    <!-- Error -->
    <div v-else-if="error" class="dashboard__error">
      <Message severity="error">
        {{ error }}
      </Message>

      <Button
        label="Reintentar"
        icon="pi pi-refresh"
        variant="outlined"
        @click="loadDashboard"
      />
    </div>

    <!-- Dashboard -->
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
        :activeAlert="activeAlert"
        @select-alert="handleAlertSelect"
      />

      <section
        ref="issuesSection"
        class="dashboard__issues"
        aria-labelledby="issues-heading"
      >
        <div class="dashboard__issues-heading">
          <h2 id="issues-heading" ref="issuesHeading" tabindex="-1">
            Listado de no conformidades
          </h2>

          <span class="dashboard__results" aria-live="polite">
            {{ filteredIssues.length }}
            {{ filteredIssues.length === 1 ? "resultado" : "resultados" }}
          </span>
        </div>

        <!-- Contexto activo -->
        <div class="dashboard__context">
          <span class="dashboard__context-label"> Contexto de consulta: </span>

          <div
            v-if="activeGlobalFilters.length"
            class="dashboard__active-filters"
          >
            <button
              v-for="filter in activeGlobalFilters"
              :key="filter.id"
              type="button"
              class="dashboard__filter-chip"
              :aria-label="`Quitar filtro: ${filter.label}`"
              @click="removeGlobalFilter(filter.id)"
            >
              <i :class="filter.icon" aria-hidden="true"></i>

              <span>{{ filter.label }}</span>

              <i class="pi pi-times" aria-hidden="true"></i>
            </button>
          </div>

          <span v-else class="dashboard__context-empty">
            Sin filtros generales aplicados.
          </span>
        </div>

        <!-- Filtros particulares y listado -->
        <div class="dashboard__results-panel">
          <IssuesListFilters
            v-model:selectedStatuses="selectedStatuses"
            v-model:selectedPriority="selectedPriority"
            v-model:searchQuery="searchQuery"
            v-model:onlyOverdue="onlyOverdue"
            :onlyClosed="onlyClosed"
            @reset="resetListFilters"
          />

          <IssuesTable :issues="filteredIssues" />
        </div>
      </section>
    </template>
  </main>
</template>

<script setup>
import { ref, computed, nextTick } from "vue";

import Button from "primevue/button";
import Message from "primevue/message";
import Skeleton from "primevue/skeleton";

import { useDashboardData } from "../../composables/useDashboardData";
import { useIssueFilters } from "../../composables/useIssueFilters";

import DashboardFilters from "../../components/DashboardFilters/DashboardFilters.vue";
import DashboardKpis from "../../components/DashboardKpis/DashboardKpis.vue";
import IssuesListFilters from "../../components/IssuesListFilters/IssuesListFilters.vue";
import IssuesTable from "../../components/IssuesTable/IssuesTable.vue";

import { getSectionLabel } from "../../utils/issues";

import { formatLocalDate, formatDisplayDate } from "../../utils/dates";

defineOptions({
  name: "DashboardView",
});

const { issues, hotels, loading, error, loadDashboard } = useDashboardData();

const {
  selectedHotel,
  selectedSection,
  selectedDateRange,
  selectedStatuses,
  selectedPriority,
  searchQuery,
  onlyOverdue,
  onlyClosed,
  activeAlert,
  totalIssues,
  openIssues,
  inProgressIssues,
  closedIssues,
  overdueIssues,
  criticalIssues,
  filteredIssues,
  selectAlert,
  resetGlobalFilters,
  resetListFilters,
} = useIssueFilters(issues);

const issuesSection = ref(null);
const issuesHeading = ref(null);

// Representación visual de los filtros generales
const activeGlobalFilters = computed(() => {
  const filters = [];

  if (selectedHotel.value != null) {
    const hotel = hotels.value.find(
      (hotel) => hotel.id === selectedHotel.value,
    );

    filters.push({
      id: "hotel",
      label: hotel?.nombre ?? "Hotel seleccionado",
      icon: "pi pi-building",
    });
  }

  if (selectedSection.value) {
    filters.push({
      id: "section",
      label: getSectionLabel(selectedSection.value),
      icon: "pi pi-th-large",
    });
  }

  const [startDate, endDate] = selectedDateRange.value ?? [];

  if (startDate && endDate) {
    const from = formatDisplayDate(formatLocalDate(startDate));

    const to = formatDisplayDate(formatLocalDate(endDate));

    filters.push({
      id: "date",
      label: `${from} - ${to}`,
      icon: "pi pi-calendar",
    });
  }

  return filters;
});

function removeGlobalFilter(id) {
  switch (id) {
    case "hotel":
      selectedHotel.value = null;
      break;

    case "section":
      selectedSection.value = null;
      break;

    case "date":
      selectedDateRange.value = null;
      break;
  }
}

async function handleAlertSelect(alert) {
  const wasActive = activeAlert.value === alert;

  selectAlert(alert);

  if (wasActive) return;

  await nextTick();

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  issuesHeading.value?.focus({
    preventScroll: true,
  });

  issuesSection.value?.scrollIntoView({
    behavior: reducedMotion ? "auto" : "smooth",
    block: "start",
  });
}
</script>

<style src="./DashboardView.css" scoped></style>
