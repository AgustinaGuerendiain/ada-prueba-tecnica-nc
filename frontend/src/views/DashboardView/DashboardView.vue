<template>
  <main class="dashboard">
    <header class="dashboard__heading">
      <h1>Gestión de no conformidades</h1>
    </header>

    <!-- Carga inicial -->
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

    <!-- Error de carga inicial -->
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

      <!-- Indicadores -->
      <Skeleton v-if="summaryLoading" height="260px" />

      <div v-else-if="summaryError" class="dashboard__error">
        <Message severity="error">
          {{ summaryError }}
        </Message>

        <Button
          label="Reintentar"
          icon="pi pi-refresh"
          variant="outlined"
          @click="loadSummary"
        />
      </div>

      <DashboardKpis
        v-else-if="summary"
        :totalIssues="summary.total"
        :openIssues="summary.open"
        :inProgressIssues="summary.inProgress"
        :closedIssues="summary.closed"
        :overdueIssues="summary.overdue"
        :criticalIssues="summary.critical"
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
            <template v-if="issuesLoading"> Cargando resultados... </template>

            <template v-else-if="!issuesError">
              {{ totalRecords }}
              {{ totalRecords === 1 ? "resultado" : "resultados" }}
            </template>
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
            v-model:selectedStatus="selectedStatus"
            v-model:selectedPriority="selectedPriority"
            v-model:searchQuery="searchQuery"
            v-model:onlyOverdue="onlyOverdue"
            :onlyClosed="onlyClosed"
            @reset="resetListFilters"
          />

          <div v-if="issuesError" class="dashboard__error">
            <Message severity="error">
              {{ issuesError }}
            </Message>

            <Button
              label="Reintentar"
              icon="pi pi-refresh"
              variant="outlined"
              @click="loadIssues"
            />
          </div>

          <IssuesTable
            v-else
            :issues="issues"
            :page="page"
            :rows="rows"
            :totalRecords="totalRecords"
            :loading="issuesLoading"
            @page-change="handlePageChange"
          />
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

// Gestión de filtros
const {
  selectedHotel,
  selectedSection,
  selectedDateRange,
  selectedStatus,
  selectedPriority,
  searchQuery,
  onlyOverdue,
  onlyClosed,
  activeAlert,
  globalParams,
  listParams,
  selectAlert,
  resetGlobalFilters,
  resetListFilters,
} = useIssueFilters();

// Carga de datos según los filtros activos
const {
  issues,
  hotels,
  summary,
  page,
  rows,
  totalRecords,
  loading,
  error,
  summaryLoading,
  summaryError,
  issuesLoading,
  issuesError,
  loadDashboard,
  loadSummary,
  loadIssues,
} = useDashboardData(globalParams, listParams);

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

// Actualiza los parámetros de paginación
function handlePageChange(event) {
  page.value = event.rows !== rows.value ? 0 : event.page;
  rows.value = event.rows;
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
