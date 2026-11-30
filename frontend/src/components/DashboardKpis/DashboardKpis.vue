<template>
  <section class="dashboard-summary" aria-labelledby="summary-heading">
    <h2 id="summary-heading" class="dashboard-summary__title">
      Situación actual
    </h2>

    <div class="dashboard-summary__panel">
      <!-- Distribución por estado -->
      <div class="status-summary">
        <div class="status-summary__total">
          <span>Total de no conformidades</span>
          <strong>{{ totalIssues }}</strong>
        </div>

        <div class="status-summary__bar" aria-hidden="true">
          <span
            v-for="status in statuses"
            :key="status.id"
            class="status-summary__segment"
            :class="`status--${status.id}`"
            :style="{ width: `${getPercentage(status.value)}%` }"
          ></span>
        </div>

        <dl class="status-summary__list">
          <div
            v-for="status in statuses"
            :key="status.id"
            class="status-summary__row"
          >
            <dt>
              <span
                class="status-summary__dot"
                :class="`status--${status.id}`"
                aria-hidden="true"
              ></span>

              {{ status.label }}
            </dt>

            <dd>
              <span class="status-summary__percentage">
                {{ formatPercentage(status.value) }}
              </span>

              <strong class="status-summary__count">
                {{ status.value }}
              </strong>
            </dd>
          </div>
        </dl>
      </div>

      <!-- Alertas interactivas -->
      <section class="attention-summary" aria-labelledby="attention-heading">
        <h3 id="attention-heading">Indicadores destacados</h3>

        <button
          v-for="alert in alerts"
          :key="alert.id"
          type="button"
          class="attention-card"
          :class="[
            `attention-card--${alert.variant}`,
            {
              'attention-card--empty': alert.value === 0,
              'attention-card--active': activeAlert === alert.id,
            },
          ]"
          :aria-pressed="activeAlert === alert.id"
          @click="emit('select-alert', alert.id)"
        >
          <span class="attention-card__heading">
            <i :class="alert.icon" aria-hidden="true"></i>
            {{ alert.label }}
          </span>

          <strong class="attention-card__value">
            {{ alert.value }}
          </strong>

          <span class="attention-card__action">
            {{ activeAlert === alert.id ? "Quitar filtro" : "Filtrar listado" }}

            <i
              :class="
                activeAlert === alert.id ? 'pi pi-filter-slash' : 'pi pi-filter'
              "
              aria-hidden="true"
            ></i>
          </span>
        </button>
      </section>
    </div>
  </section>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  totalIssues: { type: Number, required: true },
  openIssues: { type: Number, required: true },
  inProgressIssues: { type: Number, required: true },
  closedIssues: { type: Number, required: true },
  overdueIssues: { type: Number, required: true },
  criticalIssues: { type: Number, required: true },
  activeAlert: { type: String, default: null },
});

const emit = defineEmits(["select-alert"]);

const statuses = computed(() => [
  {
    id: "open",
    label: "Abiertas",
    value: props.openIssues,
  },
  {
    id: "progress",
    label: "En progreso",
    value: props.inProgressIssues,
  },
  {
    id: "closed",
    label: "Cerradas",
    value: props.closedIssues,
  },
]);

const alerts = computed(() => [
  {
    id: "overdue",
    label: "Vencidas",
    value: props.overdueIssues,
    icon: "pi pi-calendar-times",
    variant: "warning",
  },
  {
    id: "critical",
    label: "Prioridad crítica",
    value: props.criticalIssues,
    icon: "pi pi-exclamation-triangle",
    variant: "danger",
  },
]);

const percentFormatter = new Intl.NumberFormat("es-ES", {
  style: "percent",
  maximumFractionDigits: 1,
});

function getPercentage(value) {
  return props.totalIssues ? (value / props.totalIssues) * 100 : 0;
}

function formatPercentage(value) {
  return props.totalIssues
    ? percentFormatter.format(value / props.totalIssues)
    : "—";
}
</script>

<style src="./DashboardKpis.css" scoped></style>
