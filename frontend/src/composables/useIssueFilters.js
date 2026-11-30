import { ref, computed, watch } from "vue";

import { formatLocalDate } from "../utils/dates";
import { ISSUE_STATUS, ISSUE_PRIORITY } from "../constants/issues";

export function useIssueFilters() {
  // Filtros generales
  const selectedHotel = ref(null);
  const selectedSection = ref(null);
  const selectedDateRange = ref(null);

  // Filtros de la tabla
  const selectedStatus = ref(null);
  const selectedPriority = ref(null);
  const searchQuery = ref("");
  const onlyOverdue = ref(false);

  const onlyClosed = computed(
    () => selectedStatus.value === ISSUE_STATUS.CLOSED,
  );

  // Solo aplicamos las fechas cuando el rango está completo
  const from = computed(() => {
    const [startDate, endDate] = selectedDateRange.value ?? [];

    return startDate && endDate ? formatLocalDate(startDate) : undefined;
  });

  const to = computed(() => {
    const [startDate, endDate] = selectedDateRange.value ?? [];

    return startDate && endDate ? formatLocalDate(endDate) : undefined;
  });

  // Parámetros compartidos por los indicadores y el listado
  const globalParams = computed(() => ({
    hotelId: selectedHotel.value ?? undefined,
    section: selectedSection.value ?? undefined,
    from: from.value,
    to: to.value,
  }));

  // Parámetros exclusivos del listado
  const listParams = computed(() => ({
    ...globalParams.value,
    status: selectedStatus.value ?? undefined,
    priority: selectedPriority.value ?? undefined,
    overdue: onlyOverdue.value ? true : undefined,
    q: searchQuery.value.trim() || undefined,
  }));

  // La alerta activa se deriva de los filtros del listado
  const activeAlert = computed(() => {
    if (searchQuery.value.trim() || selectedStatus.value) {
      return null;
    }

    if (!selectedPriority.value && onlyOverdue.value) {
      return "overdue";
    }

    if (
      selectedPriority.value === ISSUE_PRIORITY.CRITICAL &&
      !onlyOverdue.value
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
    selectedStatus.value = null;
    selectedPriority.value = null;
    searchQuery.value = "";
    onlyOverdue.value = false;
  }

  // Las alertas reemplazan los filtros del listado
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
      selectedPriority.value = ISSUE_PRIORITY.CRITICAL;
    }
  }

  // Evita combinar el estado cerrada con el filtro de vencidas
  watch(onlyClosed, (value) => {
    if (value) {
      onlyOverdue.value = false;
    }
  });

  return {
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
  };
}
