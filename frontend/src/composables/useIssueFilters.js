import { ref, computed, watch } from "vue";

import { formatLocalDate } from "../utils/dates";
import { ISSUE_STATUS, ISSUE_PRIORITY } from "../constants/issues";

// Permite buscar sin distinguir mayusculas, tildes
function normalizeText(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function useIssueFilters(issues) {
  // Filtros generales
  const selectedHotel = ref(null);
  const selectedSection = ref(null);
  const selectedDateRange = ref(null);

  // Filtros de la tabla
  const selectedStatuses = ref([]);
  const selectedPriority = ref(null);
  const searchQuery = ref("");
  const onlyOverdue = ref(false);

  // Los filtros generales afectan tanto a los indicadores como al listado
  const globalFilteredIssues = computed(() => {
    const [startDate, endDate] = selectedDateRange.value ?? [];

    const from = startDate ? formatLocalDate(startDate) : null;
    const to = endDate ? formatLocalDate(endDate) : null;

    return issues.value.filter((issue) => {
      const openedDate = issue.openedAt.slice(0, 10);

      const matchesHotel =
        selectedHotel.value == null || issue.hotelId === selectedHotel.value;

      const matchesSection =
        selectedSection.value == null ||
        issue.seccion === selectedSection.value;

      // El filtro de fechas solo se aplica cuando el rango está completo
      const matchesDate =
        !from || !to || (openedDate >= from && openedDate <= to);

      return matchesHotel && matchesSection && matchesDate;
    });
  });

  // Indicadores por estado
  const totalIssues = computed(() => globalFilteredIssues.value.length);

  const openIssues = computed(
    () =>
      globalFilteredIssues.value.filter(
        (issue) => issue.estado === ISSUE_STATUS.OPEN,
      ).length,
  );

  const inProgressIssues = computed(
    () =>
      globalFilteredIssues.value.filter(
        (issue) => issue.estado === ISSUE_STATUS.IN_PROGRESS,
      ).length,
  );

  const closedIssues = computed(
    () =>
      globalFilteredIssues.value.filter(
        (issue) => issue.estado === ISSUE_STATUS.CLOSED,
      ).length,
  );

  // Indicadores de atencion
  const overdueIssues = computed(
    () => globalFilteredIssues.value.filter((issue) => issue.overdue).length,
  );

  const criticalIssues = computed(
    () =>
      globalFilteredIssues.value.filter(
        (issue) =>
          issue.prioridad === ISSUE_PRIORITY.CRITICAL &&
          issue.estado !== ISSUE_STATUS.CLOSED,
      ).length,
  );

  // Garantiza un array incluso cuando el MultiSelect devuelve null al limpiar
  const statuses = computed(() => selectedStatuses.value ?? []);

  const onlyClosed = computed(
    () =>
      statuses.value.length === 1 &&
      statuses.value.includes(ISSUE_STATUS.CLOSED),
  );

  // Los filtros particulares afectan nada mas al listado
  const filteredIssues = computed(() => {
    const query = normalizeText(searchQuery.value);

    return globalFilteredIssues.value.filter((issue) => {
      const matchesStatus =
        statuses.value.length === 0 || statuses.value.includes(issue.estado);

      const matchesPriority =
        selectedPriority.value == null ||
        issue.prioridad === selectedPriority.value;

      const matchesOverdue = !onlyOverdue.value || issue.overdue;

      const matchesSearch =
        !query ||
        normalizeText(issue.titulo).includes(query) ||
        String(issue.id).includes(query);

      return (
        matchesStatus && matchesPriority && matchesOverdue && matchesSearch
      );
    });
  });

  // La alerta activa se deriva de los filtros para evitar duplicar estados
  const activeAlert = computed(() => {
    if (searchQuery.value.trim()) return null;

    const selected = statuses.value;
    const priority = selectedPriority.value;
    const overdue = onlyOverdue.value;

    const allStatuses =
      selected.length === 0 ||
      selected.length === Object.keys(ISSUE_STATUS).length;

    if (allStatuses && !priority && overdue) {
      return "overdue";
    }

    if (
      selected.length === 2 &&
      selected.includes(ISSUE_STATUS.OPEN) &&
      selected.includes(ISSUE_STATUS.IN_PROGRESS) &&
      priority === ISSUE_PRIORITY.CRITICAL &&
      !overdue
    ) {
      return "critical";
    }

    return null;
  });

  function resetGlobalFilters() {
    selectedHotel.value = null;
    selectedSection.value = null;
    selectedDateRange.value = null;
  }

  function resetListFilters() {
    selectedStatuses.value = [];
    selectedPriority.value = null;
    searchQuery.value = "";
    onlyOverdue.value = false;
  }

  // Las alertas reemplazan los filtros del listado sin modificar el contexto general
  function selectAlert(alert) {
    if (alert !== "overdue" && alert !== "critical") {
      return;
    }

    const isActive = activeAlert.value === alert;

    resetListFilters();

    if (isActive) return;

    if (alert === "overdue") {
      onlyOverdue.value = true;
    }

    if (alert === "critical") {
      selectedStatuses.value = [ISSUE_STATUS.OPEN, ISSUE_STATUS.IN_PROGRESS];

      selectedPriority.value = ISSUE_PRIORITY.CRITICAL;
    }
  }

  // Evita combinar el estado Cerrada con el filtro de vencidas
  watch(onlyClosed, (value) => {
    if (value) {
      onlyOverdue.value = false;
    }
  });

  return {
    selectedHotel,
    selectedSection,
    selectedDateRange,
    selectedStatuses,
    selectedPriority,
    searchQuery,
    onlyOverdue,
    onlyClosed,
    activeAlert,
    globalFilteredIssues,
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
  };
}
