import { describe, it, expect, afterEach } from "vitest";
import { effectScope, nextTick } from "vue";

import { useIssueFilters } from "./useIssueFilters";

describe("useIssueFilters", () => {
  let scope;

  function setup() {
    scope = effectScope();
    return scope.run(() => useIssueFilters());
  }

  afterEach(() => {
    scope?.stop();
  });

  it("aplica los filtros generales a ambas consultas", () => {
    const filters = setup();

    filters.selectedHotel.value = 1;
    filters.selectedSection.value = "COCINA";

    expect(filters.globalParams.value).toMatchObject({
      hotelId: 1,
      section: "COCINA",
    });

    expect(filters.listParams.value).toMatchObject({
      hotelId: 1,
      section: "COCINA",
    });
  });

  it("aplica los filtros particulares únicamente al listado", () => {
    const filters = setup();

    filters.selectedStatus.value = "OPEN";
    filters.selectedPriority.value = "CRITICAL";
    filters.searchQuery.value = "limpieza";

    expect(filters.listParams.value).toMatchObject({
      status: "OPEN",
      priority: "CRITICAL",
      q: "limpieza",
    });

    expect(filters.globalParams.value).not.toHaveProperty("status");
    expect(filters.globalParams.value).not.toHaveProperty("priority");
    expect(filters.globalParams.value).not.toHaveProperty("q");
  });

  it("aplica las fechas solo cuando el rango está completo", () => {
    const filters = setup();

    filters.selectedDateRange.value = [new Date(2026, 10, 1)];

    expect(filters.globalParams.value.from).toBeUndefined();
    expect(filters.globalParams.value.to).toBeUndefined();

    filters.selectedDateRange.value = [
      new Date(2026, 10, 1),
      new Date(2026, 10, 30),
    ];

    expect(filters.globalParams.value).toMatchObject({
      from: "2026-11-01",
      to: "2026-11-30",
    });
  });

  it("activa y desactiva los filtros mediante los indicadores", () => {
    const filters = setup();

    filters.selectedHotel.value = 1;

    filters.selectAlert("overdue");

    expect(filters.listParams.value.overdue).toBe(true);
    expect(filters.activeAlert.value).toBe("overdue");

    filters.selectAlert("critical");

    expect(filters.listParams.value.overdue).toBeUndefined();
    expect(filters.listParams.value.priority).toBe("CRITICAL");
    expect(filters.activeAlert.value).toBe("critical");

    filters.selectAlert("critical");

    expect(filters.activeAlert.value).toBeNull();
    expect(filters.listParams.value.priority).toBeUndefined();

    // Los indicadores no modifican el contexto general
    expect(filters.selectedHotel.value).toBe(1);
  });

  it("desactiva el filtro de vencidas al seleccionar cerradas", async () => {
    const filters = setup();

    filters.onlyOverdue.value = true;
    filters.selectedStatus.value = "CLOSED";

    await nextTick();

    expect(filters.onlyOverdue.value).toBe(false);
    expect(filters.listParams.value.overdue).toBeUndefined();
  });
});
