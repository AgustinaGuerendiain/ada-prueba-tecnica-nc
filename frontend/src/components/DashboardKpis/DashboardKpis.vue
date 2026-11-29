<template>
  <section class="dashboard-summary" aria-label="Indicadores">
    <div class="dashboard-kpis">
      <KpiCard
        title="Total de NC"
        :value="totalIssues"
        icon="pi pi-list"
        variant="neutral"
        action="Ver todas"
        :active="activeKpi === 'all'"
        @select="emit('select', 'all')"
      />

      <KpiCard
        title="Abiertas"
        :value="openIssues"
        icon="pi pi-folder-open"
        variant="neutral"
        :action="activeKpi === 'open' ? 'Quitar filtro' : 'Ver abiertas'"
        :active="activeKpi === 'open'"
        @select="emit('select', 'open')"
      />

      <KpiCard
        title="En progreso"
        :value="inProgressIssues"
        icon="pi pi-clock"
        variant="primary"
        :action="
          activeKpi === 'inProgress' ? 'Quitar filtro' : 'Ver en progreso'
        "
        :active="activeKpi === 'inProgress'"
        @select="emit('select', 'inProgress')"
      />

      <KpiCard
        title="Cerradas"
        :value="closedIssues"
        icon="pi pi-check-circle"
        variant="success"
        :action="activeKpi === 'closed' ? 'Quitar filtro' : 'Ver cerradas'"
        :active="activeKpi === 'closed'"
        @select="emit('select', 'closed')"
      />
    </div>

    <section class="dashboard-attention">
      <h2>Requieren atención</h2>

      <div class="dashboard-attention__list">
        <button
          type="button"
          class="dashboard-attention__row"
          :class="{
            'dashboard-attention__row--active': activeKpi === 'overdue',
          }"
          :aria-pressed="activeKpi === 'overdue'"
          @click="emit('select', 'overdue')"
        >
          <span class="attention-icon attention-icon--warning">
            <i class="pi pi-calendar-times" aria-hidden="true"></i>
          </span>

          <strong class="attention-count attention-count--warning">
            {{ overdueIssues }}
          </strong>

          <span class="attention-text">
            <span>NC vencidas</span>
            <small>Han superado su fecha límite.</small>
          </span>

          <span class="attention-action">
            <span>
              {{ activeKpi === "overdue" ? "Quitar filtro" : "Ver vencidas" }}
            </span>

            <i
              :class="
                activeKpi === 'overdue' ? 'pi pi-times' : 'pi pi-chevron-right'
              "
              aria-hidden="true"
            ></i>
          </span>
        </button>

        <button
          type="button"
          class="dashboard-attention__row"
          :class="{
            'dashboard-attention__row--active': activeKpi === 'critical',
          }"
          :aria-pressed="activeKpi === 'critical'"
          @click="emit('select', 'critical')"
        >
          <span class="attention-icon attention-icon--danger">
            <i class="pi pi-exclamation-triangle" aria-hidden="true"></i>
          </span>

          <strong class="attention-count attention-count--danger">
            {{ criticalIssues }}
          </strong>

          <span class="attention-text">
            <span>NC críticas sin cerrar</span>
            <small>Abiertas o en progreso.</small>
          </span>

          <span class="attention-action">
            <span>
              {{ activeKpi === "critical" ? "Quitar filtro" : "Ver críticas" }}
            </span>

            <i
              :class="
                activeKpi === 'critical' ? 'pi pi-times' : 'pi pi-chevron-right'
              "
              aria-hidden="true"
            ></i>
          </span>
        </button>
      </div>
    </section>
  </section>
</template>

<script setup>
import KpiCard from "../KpiCard/KpiCard.vue";

defineProps({
  totalIssues: {
    type: Number,
    required: true,
  },
  openIssues: {
    type: Number,
    required: true,
  },
  inProgressIssues: {
    type: Number,
    required: true,
  },
  closedIssues: {
    type: Number,
    required: true,
  },
  overdueIssues: {
    type: Number,
    required: true,
  },
  criticalIssues: {
    type: Number,
    required: true,
  },
  activeKpi: {
    type: String,
    default: null,
  },
});

const emit = defineEmits(["select"]);
</script>

<style src="./DashboardKpis.css" scoped></style>
