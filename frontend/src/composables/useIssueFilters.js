import { ref, computed, watch } from "vue";

import { formatLocalDate } from "../utils/dates";

import { ISSUE_STATUS, ISSUE_PRIORITY } from "../constants/issues";

export function useIssueFilters(issues) {
  // Filtros generales
  const selectedHotel = ref(null);
  const selectedSection = ref(null);
  const selectedDateRange = ref(null);

  // Filtros del la tabla
  const selectedStatuses = ref([]);
  const selectedPriority = ref(null);
  const searchQuery = ref("");
  const onlyOverdue = ref(false);

  // Aplica filtros generales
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

  // Normaliza la selección del MultiSelect para que use array
  const statuses = computed(() => selectedStatuses.value ?? []);

  const onlyClosed = computed(
    () =>
      statuses.value.length === 1 &&
      statuses.value.includes(ISSUE_STATUS.CLOSED),
  );

  // Aplica filtros particulares del listado
  const filteredIssues = computed(() => {
    const query = searchQuery.value.trim().toLowerCase();

    return globalFilteredIssues.value.filter((issue) => {
      const matchesStatus =
        statuses.value.length === 0 || statuses.value.includes(issue.estado);

      const matchesPriority =
        selectedPriority.value == null ||
        issue.prioridad === selectedPriority.value;

      const matchesOverdue = !onlyOverdue.value || issue.overdue;

      const matchesSearch =
        !query ||
        issue.titulo.toLowerCase().includes(query) ||
        String(issue.id).includes(query);

      return (
        matchesStatus && matchesPriority && matchesOverdue && matchesSearch
      );
    });
  });

  // Determina si los filtros coinciden con alguna alerta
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
