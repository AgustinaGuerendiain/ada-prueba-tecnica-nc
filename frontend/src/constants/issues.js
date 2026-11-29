export const ISSUE_STATUS = Object.freeze({
  OPEN: "OPEN",
  IN_PROGRESS: "IN_PROGRESS",
  CLOSED: "CLOSED",
});

export const ISSUE_PRIORITY = Object.freeze({
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  CRITICAL: "CRITICAL",
});

export const STATUS_CONFIG = {
  [ISSUE_STATUS.OPEN]: {
    label: "Abierta",
    severity: "secondary",
  },
  [ISSUE_STATUS.IN_PROGRESS]: {
    label: "En progreso",
    severity: "info",
  },
  [ISSUE_STATUS.CLOSED]: {
    label: "Cerrada",
    severity: "success",
  },
};

export const PRIORITY_CONFIG = {
  [ISSUE_PRIORITY.LOW]: {
    label: "Baja",
    severity: "secondary",
  },
  [ISSUE_PRIORITY.MEDIUM]: {
    label: "Media",
    severity: "info",
  },
  [ISSUE_PRIORITY.HIGH]: {
    label: "Alta",
    severity: "warn",
  },
  [ISSUE_PRIORITY.CRITICAL]: {
    label: "Crítica",
    severity: "danger",
  },
};

export const SECTION_OPTIONS = [
  { label: "Cocina", value: "COCINA" },
  { label: "Habitaciones", value: "HABITACIONES" },
  { label: "Piscina", value: "PISCINA" },
  { label: "Seguridad", value: "SEGURIDAD" },
  { label: "Legionella", value: "LEGIONELLA" },
  { label: "Almacén", value: "ALMACEN" },
];
