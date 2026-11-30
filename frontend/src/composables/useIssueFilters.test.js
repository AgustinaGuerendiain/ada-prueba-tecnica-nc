import { describe, it, expect } from "vitest";
import { ref, effectScope } from "vue";

import { useIssueFilters } from "./useIssueFilters";
import { ISSUE_STATUS, ISSUE_PRIORITY } from "../constants/issues";

const mockIssues = [
  {
    id: 1,
    titulo: "Problema de higiene",
    hotelId: 1,
    seccion: "COCINA",
    estado: ISSUE_STATUS.OPEN,
    prioridad: ISSUE_PRIORITY.CRITICAL,
    openedAt: "2026-11-10T10:00:00",
    overdue: true,
  },
  {
    id: 2,
    titulo: "Problema de mantenimiento",
    hotelId: 1,
    seccion: "HABITACIONES",
    estado: ISSUE_STATUS.IN_PROGRESS,
    prioridad: ISSUE_PRIORITY.HIGH,
    openedAt: "2026-11-15T10:00:00",
    overdue: false,
  },
  {
    id: 3,
    titulo: "Problema de seguridad",
    hotelId: 2,
    seccion: "SEGURIDAD",
    estado: ISSUE_STATUS.CLOSED,
    prioridad: ISSUE_PRIORITY.CRITICAL,
    openedAt: "2026-11-20T10:00:00",
    overdue: false,
  },
];

describe("useIssueFilters", () => {
  it("calcula correctamente los indicadores por estado", () => {
    const scope = effectScope();

    scope.run(() => {
      // Arrange: prepara los datos
      const issues = ref(mockIssues);

      // Act: ejecuta el composable
      const filters = useIssueFilters(issues);

      // Assert: comprueba los resultados
      expect(filters.totalIssues.value).toBe(3);
      expect(filters.openIssues.value).toBe(1);
      expect(filters.inProgressIssues.value).toBe(1);
      expect(filters.closedIssues.value).toBe(1);
    });

    scope.stop();
  });

  it("excluye las no conformidades críticas cerradas", () => {
    const scope = effectScope();

    scope.run(() => {
      const issues = ref(mockIssues);
      const filters = useIssueFilters(issues);

      expect(filters.criticalIssues.value).toBe(1);
    });

    scope.stop();
  });
});
