<template>
  <main class="issue-detail">
    <div class="issue-detail__navigation">
      <RouterLink :to="{ name: 'dashboard' }" class="issue-detail__back">
        <i class="pi pi-arrow-left" aria-hidden="true"></i>
        Volver al listado
      </RouterLink>

      <span class="issue-detail__reference">
        No conformidad #{{ route.params.id }}
      </span>
    </div>

    <!-- Cargando -->
    <div
      v-if="loading"
      class="issue-detail__loading"
      role="status"
      aria-label="Cargando no conformidad"
    >
      <Skeleton width="70%" height="2rem" />
      <Skeleton width="40%" height="1.5rem" />
      <Skeleton height="120px" />
      <Skeleton height="160px" />
      <Skeleton height="240px" />
    </div>

    <!-- Error -->
    <div v-else-if="error" class="issue-detail__error">
      <Message severity="error">
        {{ error }}
      </Message>

      <Button
        label="Reintentar"
        icon="pi pi-refresh"
        variant="outlined"
        @click="retryCount++"
      />
    </div>

    <!-- Detalle -->
    <template v-else-if="issue">
      <header class="issue-detail__heading">
        <h1>{{ issue.titulo }}</h1>

        <div class="issue-detail__location">
          <i class="pi pi-building" aria-hidden="true"></i>

          <span>{{ issue.hotelNombre }}</span>

          <template v-if="issue.ciudad">
            <span aria-hidden="true">·</span>
            <span>{{ issue.ciudad }}</span>
          </template>

          <span aria-hidden="true">·</span>
          <span>{{ getSectionLabel(issue.seccion) }}</span>
        </div>
      </header>

      <!-- Resumen operativo -->
      <section class="issue-overview" aria-label="Situación actual">
        <div class="issue-overview__item">
          <span class="issue-overview__label">
            <i class="pi pi-list-check" aria-hidden="true"></i>
            Estado actual
          </span>

          <Tag
            :value="STATUS_CONFIG[issue.estado].label"
            :severity="STATUS_CONFIG[issue.estado].severity"
          />
        </div>

        <div class="issue-overview__item">
          <span class="issue-overview__label">
            <i class="pi pi-flag" aria-hidden="true"></i>
            Prioridad
          </span>

          <Tag
            :value="PRIORITY_CONFIG[issue.prioridad].label"
            :severity="PRIORITY_CONFIG[issue.prioridad].severity"
          />
        </div>

        <div class="issue-overview__item">
          <span class="issue-overview__label">
            <i class="pi pi-user" aria-hidden="true"></i>
            Responsable
          </span>

          <strong class="issue-overview__value">
            {{ issue.responsable || "Sin asignar" }}
          </strong>
        </div>

        <div
          class="issue-overview__item"
          :class="{
            'issue-overview__item--overdue': issue.overdue,
          }"
        >
          <span class="issue-overview__label">
            <i class="pi pi-calendar" aria-hidden="true"></i>
            Vencimiento
          </span>

          <strong class="issue-overview__value">
            {{ formatDisplayDate(issue.dueDate) }}
          </strong>

          <span v-if="issue.overdue" class="issue-overview__warning">
            <i class="pi pi-clock" aria-hidden="true"></i>
            Fuera de plazo
          </span>
        </div>
      </section>

      <!-- Descripción -->
      <Card class="detail-card">
        <template #title>
          <h2 class="detail-card__title">Descripción del hallazgo</h2>
        </template>

        <template #content>
          <p class="issue-detail__description">
            {{ issue.descripcion || "Sin descripción registrada." }}
          </p>
        </template>
      </Card>

      <!-- Información de origen -->
      <Card class="detail-card">
        <template #title>
          <h2 class="detail-card__title">
            <i class="pi pi-clipboard" aria-hidden="true"></i>
            Información de origen
          </h2>
        </template>

        <template #content>
          <dl class="detail-fields">
            <div>
              <dt>Auditoría de origen</dt>

              <dd>
                {{ issue.auditId != null ? `#${issue.auditId}` : "—" }}
              </dd>
            </div>

            <div v-if="issue.auditPlantilla">
              <dt>Plantilla de auditoría</dt>
              <dd>{{ issue.auditPlantilla }}</dd>
            </div>

            <div>
              <dt>Fecha de apertura</dt>
              <dd>
                {{ formatDisplayDateTime(issue.openedAt) }}
              </dd>
            </div>

            <div>
              <dt>Fecha de cierre</dt>
              <dd>
                {{
                  issue.closedAt
                    ? formatDisplayDateTime(issue.closedAt)
                    : "Sin cerrar"
                }}
              </dd>
            </div>
          </dl>
        </template>
      </Card>

      <!-- Historial -->
      <Card class="detail-card">
        <template #title>
          <div class="detail-card__heading">
            <h2 class="detail-card__title">
              <i class="pi pi-history" aria-hidden="true"></i>
              Historial de cambios
            </h2>

            <span class="detail-card__count">
              {{ history.length }}
              {{ history.length === 1 ? "registro" : "registros" }}
            </span>
          </div>
        </template>

        <template #content>
          <Timeline
            v-if="history.length"
            :value="history"
            class="issue-history"
          >
            <template #marker="{ item }">
              <span
                class="history-marker"
                :class="`history-marker--${STATUS_CONFIG[item.toStatus].severity}`"
              >
                <i
                  :class="getHistoryIcon(item.toStatus)"
                  aria-hidden="true"
                ></i>
              </span>
            </template>

            <template #content="{ item }">
              <div class="history-entry">
                <div class="history-entry__heading">
                  <strong>
                    {{ getHistoryTitle(item) }}
                  </strong>

                  <span class="history-entry__date">
                    {{ formatDisplayDateTime(item.changedAt) }}
                  </span>
                </div>

                <div class="history-entry__states">
                  <template v-if="item.fromStatus">
                    <Tag
                      :value="STATUS_CONFIG[item.fromStatus].label"
                      :severity="STATUS_CONFIG[item.fromStatus].severity"
                    />

                    <i class="pi pi-arrow-right" aria-hidden="true"></i>
                  </template>

                  <Tag
                    :value="STATUS_CONFIG[item.toStatus].label"
                    :severity="STATUS_CONFIG[item.toStatus].severity"
                  />
                </div>

                <span class="history-entry__user">
                  <i class="pi pi-user" aria-hidden="true"></i>
                  {{ item.changedBy }}
                </span>

                <p v-if="item.comentario" class="history-entry__comment">
                  {{ item.comentario }}
                </p>
              </div>
            </template>
          </Timeline>

          <p v-else class="issue-detail__empty">
            No hay cambios registrados en el historial.
          </p>
        </template>
      </Card>
    </template>
  </main>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useRoute, RouterLink } from "vue-router";

import Card from "primevue/card";
import Tag from "primevue/tag";
import Timeline from "primevue/timeline";
import Skeleton from "primevue/skeleton";
import Message from "primevue/message";
import Button from "primevue/button";

import { getIssueById } from "../../api/issues";

import {
  ISSUE_STATUS,
  STATUS_CONFIG,
  PRIORITY_CONFIG,
} from "../../constants/issues";

import { formatDisplayDate, formatDisplayDateTime } from "../../utils/dates";

import { getSectionLabel } from "../../utils/issues";

const route = useRoute();

const issue = ref(null);
const loading = ref(true);
const error = ref("");
const retryCount = ref(0);

const history = computed(() =>
  [...(issue.value?.historial ?? [])].sort((a, b) =>
    a.changedAt.localeCompare(b.changedAt),
  ),
);

function getHistoryTitle(item) {
  if (!item.fromStatus) {
    return item.toStatus === ISSUE_STATUS.OPEN
      ? "Apertura de la no conformidad"
      : "Estado inicial";
  }

  if (
    item.fromStatus === ISSUE_STATUS.CLOSED &&
    item.toStatus === ISSUE_STATUS.OPEN
  ) {
    return "Reapertura de la no conformidad";
  }

  switch (item.toStatus) {
    case ISSUE_STATUS.IN_PROGRESS:
      return "Inicio de resolución";

    case ISSUE_STATUS.CLOSED:
      return "Cierre de la no conformidad";

    default:
      return "Cambio de estado";
  }
}

function getHistoryIcon(status) {
  switch (status) {
    case ISSUE_STATUS.OPEN:
      return "pi pi-folder-open";

    case ISSUE_STATUS.IN_PROGRESS:
      return "pi pi-clock";

    case ISSUE_STATUS.CLOSED:
      return "pi pi-check";

    default:
      return "pi pi-history";
  }
}

watch(
  [() => route.params.id, retryCount],

  async ([id], previous, onCleanup) => {
    let active = true;

    onCleanup(() => {
      active = false;
    });

    loading.value = true;
    error.value = "";
    issue.value = null;

    try {
      const data = await getIssueById(id);

      if (active) {
        issue.value = data;
      }
    } catch (err) {
      if (!active) return;

      error.value =
        err.response?.status === 404
          ? "No se encontró la no conformidad solicitada."
          : "No se pudo cargar el detalle de la no conformidad.";
    } finally {
      if (active) {
        loading.value = false;
      }
    }
  },

  { immediate: true },
);
</script>

<style src="./IssueDetailView.css" scoped></style>
