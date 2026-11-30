import { ref, watch, onMounted } from "vue";

import { getIssues, getIssueSummary } from "../api/issues";
import { getHotels } from "../api/hotels";

export function useDashboardData(globalParams, listParams) {
  const issues = ref([]);
  const hotels = ref([]);
  const summary = ref(null);

  // Paginación
  const page = ref(0);
  const rows = ref(10);
  const totalRecords = ref(0);

  // Estados de carga y errores
  const loading = ref(true);
  const error = ref("");

  const summaryLoading = ref(false);
  const summaryError = ref("");

  const issuesLoading = ref(false);
  const issuesError = ref("");

  async function loadSummary() {
    summaryLoading.value = true;
    summaryError.value = "";

    try {
      summary.value = await getIssueSummary(globalParams.value);
    } catch {
      summaryError.value = "No se pudieron cargar los indicadores.";
    } finally {
      summaryLoading.value = false;
    }
  }

  async function loadIssues() {
    issuesLoading.value = true;
    issuesError.value = "";

    try {
      const data = await getIssues({
        ...listParams.value,
        page: page.value,
        size: rows.value,
      });

      issues.value = data.content;
      totalRecords.value = data.totalElements;
    } catch {
      issuesError.value = "No se pudo cargar el listado.";
    } finally {
      issuesLoading.value = false;
    }
  }

  async function loadDashboard() {
    loading.value = true;
    error.value = "";

    try {
      const [hotelsData] = await Promise.all([
        getHotels(),
        loadSummary(),
        loadIssues(),
      ]);

      hotels.value = hotelsData;
    } catch {
      error.value = "No se pudieron cargar los hoteles.";
    } finally {
      loading.value = false;
    }
  }

  // Actualiza los indicadores cuando cambia el contexto general
  watch(globalParams, loadSummary);

  // Actualiza el listado cuando cambian los filtros o la paginación.
  watch(
    [listParams, page, rows],
    ([params, currentPage, pageSize], [oldParams, , oldSize]) => {
      const filtersChanged = params !== oldParams;
      const sizeChanged = pageSize !== oldSize;

      if ((filtersChanged || sizeChanged) && currentPage !== 0) {
        page.value = 0;
        return;
      }

      loadIssues();
    },
  );

  onMounted(loadDashboard);

  return {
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
  };
}
