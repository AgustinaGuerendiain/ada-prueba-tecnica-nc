<template>
  <main class="issue-detail">
    <!-- Navegación -->
    <nav class="issue-detail__breadcrumb" aria-label="Ruta de navegación">
      <RouterLink :to="{ name: 'dashboard' }"> Cuadro de mando </RouterLink>

      <i class="pi pi-chevron-right" aria-hidden="true"></i>

      <span aria-current="page"> NC #{{ route.params.id }} </span>
    </nav>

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
        <span class="issue-detail__reference">
          No conformidad #{{ issue.id }}
        </span>

        <h1>{{ issue.titulo }}</h1>

        <div class="issue-detail__tags">
          <Tag
            :value="STATUS_CONFIG[issue.estado].label"
            :severity="STATUS_CONFIG[issue.estado].severity"
          />

          <Tag
            :value="`Prioridad ${PRIORITY_CONFIG[issue.prioridad].label.toLowerCase()}`"
            :severity="PRIORITY_CONFIG[issue.prioridad].severity"
          />

          <Tag
            v-if="issue.overdue"
            value="Vencida"
            severity="warn"
            icon="pi pi-clock"
          />
        </div>
      </header>

      <!-- Descripción -->
      <Card>
        <template #title>
          <h2 class="detail-card__title">Descripción</h2>
        </template>

        <template #content>
          <p class="issue-detail__description">
            {{ issue.descripcion || "Sin descripción registrada." }}
          </p>
        </template>
      </Card>

      <div class="issue-detail__grid">
        <!-- Información general -->
        <Card>
          <template #title>
            <h2 class="detail-card__title">
              <i class="pi pi-building" aria-hidden="true"></i>
              Información general
            </h2>
          </template>

          <template #content>
            <dl class="detail-fields">
              <div>
                <dt>Hotel</dt>
                <dd>{{ issue.hotelNombre }}</dd>

                <span class="detail-fields__secondary">
                  {{ issue.ciudad }}
                </span>
              </div>

              <div>
                <dt>Sección</dt>
                <dd>{{ getSectionLabel(issue.seccion) }}</dd>
              </div>

              <div>
                <dt>Responsable</dt>
                <dd>{{ issue.responsable }}</dd>
              </div>

              <div>
                <dt>Auditoría de origen</dt>
                <dd>#{{ issue.auditId }}</dd>

                <span
                  v-if="issue.auditPlantilla"
                  class="detail-fields__secondary"
                >
                  Plantilla: {{ issue.auditPlantilla }}
                </span>
              </div>
            </dl>
          </template>
        </Card>

        <!-- Fechas y plazos -->
        <Card>
          <template #title>
            <h2 class="detail-card__title">
              <i class="pi pi-calendar" aria-hidden="true"></i>
              Fechas y plazos
            </h2>
          </template>

          <template #content>
            <dl class="detail-fields">
              <div>
                <dt>Fecha de apertura</dt>
                <dd>
                  {{ formatDisplayDateTime(issue.openedAt) }}
                </dd>
              </div>

              <div>
                <dt>Fecha de vencimiento</dt>

                <dd
                  :class="{
                    'detail-fields__overdue': issue.overdue,
                  }"
                >
                  {{ formatDisplayDate(issue.dueDate) }}
                </dd>

                <span v-if="issue.overdue" class="detail-fields__overdue-label">
                  <i class="pi pi-clock" aria-hidden="true"></i>
                  Fuera de plazo
                </span>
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
      </div>

      <!-- Historial -->
      <Card>
        <template #title>
          <h2 class="detail-card__title">
            <i class="pi pi-history" aria-hidden="true"></i>
            Historial de cambios
          </h2>
        </template>

        <template #content>
          <Timeline
            v-if="history.length"
            :value="history"
            class="issue-history"
          >
            <template #content="{ item }">
              <div class="history-entry">
                <div class="history-entry__states">
                  <template v-if="item.fromStatus">
                    <Tag
                      :value="STATUS_CONFIG[item.fromStatus].label"
                      :severity="STATUS_CONFIG[item.fromStatus].severity"
                    />

                    <i class="pi pi-arrow-right" aria-hidden="true"></i>
                  </template>

                  <span v-else class="history-entry__initial">
                    {{
                      item.toStatus === ISSUE_STATUS.OPEN
                        ? "Apertura de la NC"
                        : "Estado inicial"
                    }}
                  </span>

                  <Tag
                    :value="STATUS_CONFIG[item.toStatus].label"
                    :severity="STATUS_CONFIG[item.toStatus].severity"
                  />
                </div>

                <span class="history-entry__date">
                  {{ formatDisplayDateTime(item.changedAt) }}
                </span>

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
  SECTION_OPTIONS,
} from "../../constants/issues";

import { formatDisplayDate, formatDisplayDateTime } from "../../utils/dates";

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

function getSectionLabel(section) {
  return (
    SECTION_OPTIONS.find((option) => option.value === section)?.label ?? section
  );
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
