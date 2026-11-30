<template>
  <div class="issues-table" :aria-busy="loading">
    <!-- Cargando listado -->
    <div v-if="loading" role="status" aria-label="Cargando listado">
      <Skeleton height="300px" />
    </div>

    <!-- Sin resultados -->
    <div v-else-if="!issues.length" class="issues-table__empty">
      <i class="pi pi-search" aria-hidden="true"></i>

      <strong>No se encontraron no conformidades</strong>
      <p>Prueba modificando los filtros seleccionados.</p>
    </div>

    <template v-else>
      <!-- Desktop -->
      <div class="issues-table__desktop">
        <DataTable :value="issues" dataKey="id" stripedRows>
          <Column header="No conformidad">
            <template #body="{ data }">
              <div class="issue-cell">
                <span class="issue-cell__secondary"> #{{ data.id }} </span>

                <strong>{{ data.titulo }}</strong>
              </div>
            </template>
          </Column>

          <Column header="Hotel / Sección">
            <template #body="{ data }">
              <div class="issue-cell">
                <span>{{ data.hotelNombre }}</span>

                <span class="issue-cell__secondary">
                  {{ getSectionLabel(data.seccion) }}
                </span>
              </div>
            </template>
          </Column>

          <Column field="responsable" header="Responsable" />

          <Column field="estado" header="Estado">
            <template #body="{ data }">
              <Tag
                :value="STATUS_CONFIG[data.estado].label"
                :severity="STATUS_CONFIG[data.estado].severity"
              />
            </template>
          </Column>

          <Column field="prioridad" header="Prioridad">
            <template #body="{ data }">
              <Tag
                :value="PRIORITY_CONFIG[data.prioridad].label"
                :severity="PRIORITY_CONFIG[data.prioridad].severity"
              />
            </template>
          </Column>

          <Column field="dueDate" header="Vencimiento">
            <template #body="{ data }">
              <div class="issue-date">
                <span>
                  {{ formatDisplayDate(data.dueDate) }}
                </span>

                <span v-if="data.overdue" class="issue-date--overdue">
                  <i class="pi pi-clock" aria-hidden="true"></i>
                  Vencida
                </span>
              </div>
            </template>
          </Column>

          <Column header="Detalle">
            <template #body="{ data }">
              <RouterLink
                :to="{
                  name: 'issue-detail',
                  params: { id: data.id },
                }"
                class="issue-detail-link"
                :aria-label="`Ver detalle de la no conformidad ${data.id}`"
                title="Ver detalle"
              >
                <i class="pi pi-eye" aria-hidden="true"></i>
              </RouterLink>
            </template>
          </Column>
        </DataTable>
      </div>

      <!-- Mobile y tablet -->
      <div class="issues-table__mobile">
        <Accordion v-model:value="expandedIssues" multiple>
          <AccordionPanel
            v-for="issue in issues"
            :key="issue.id"
            :value="String(issue.id)"
          >
            <AccordionHeader>
              <span class="issue-mobile__summary">
                <span class="issue-mobile__id"> #{{ issue.id }} </span>

                <strong class="issue-mobile__title">
                  {{ issue.titulo }}
                </strong>

                <span class="issue-mobile__hotel">
                  {{ issue.hotelNombre }}
                </span>

                <span class="issue-mobile__tags">
                  <span class="issue-mobile__tag-group">
                    <span class="issue-mobile__tag-label">Estado</span>

                    <Tag
                      :value="STATUS_CONFIG[issue.estado].label"
                      :severity="STATUS_CONFIG[issue.estado].severity"
                    />
                  </span>

                  <span class="issue-mobile__tag-group">
                    <span class="issue-mobile__tag-label">Prioridad</span>

                    <Tag
                      :value="PRIORITY_CONFIG[issue.prioridad].label"
                      :severity="PRIORITY_CONFIG[issue.prioridad].severity"
                    />
                  </span>

                  <span v-if="issue.overdue" class="issue-mobile__tag-group">
                    <span class="issue-mobile__tag-label">Vencimiento</span>

                    <Tag value="Vencida" severity="warn" />
                  </span>
                </span>
              </span>
            </AccordionHeader>

            <AccordionContent>
              <dl class="issue-mobile__details">
                <div>
                  <dt>Sección</dt>
                  <dd>{{ getSectionLabel(issue.seccion) }}</dd>
                </div>

                <div>
                  <dt>Responsable</dt>
                  <dd>{{ issue.responsable }}</dd>
                </div>

                <div>
                  <dt>Vencimiento</dt>
                  <dd>
                    {{ formatDisplayDate(issue.dueDate) }}
                  </dd>
                </div>
              </dl>

              <div class="issue-mobile__actions">
                <RouterLink
                  :to="{
                    name: 'issue-detail',
                    params: { id: issue.id },
                  }"
                  class="issue-detail-link"
                  :aria-label="`Ver detalle de la no conformidad ${issue.id}`"
                >
                  <i class="pi pi-eye" aria-hidden="true"></i>
                  <span>Ver detalle</span>
                </RouterLink>
              </div>
            </AccordionContent>
          </AccordionPanel>
        </Accordion>
      </div>
    </template>

    <!-- Paginación compartida -->
    <div v-if="totalRecords > 0" class="issues-table__pagination">
      <Paginator
        :first="page * rows"
        :rows="rows"
        :totalRecords="totalRecords"
        :rowsPerPageOptions="[5, 10, 20, 50]"
        :template="{
          '767px':
            'PrevPageLink CurrentPageReport NextPageLink RowsPerPageDropdown',
          default:
            'CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown',
        }"
        currentPageReportTemplate="{first}-{last} de {totalRecords}"
        @page="emit('page-change', $event)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import { RouterLink } from "vue-router";

import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Tag from "primevue/tag";
import Paginator from "primevue/paginator";
import Skeleton from "primevue/skeleton";

import Accordion from "primevue/accordion";
import AccordionPanel from "primevue/accordionpanel";
import AccordionHeader from "primevue/accordionheader";
import AccordionContent from "primevue/accordioncontent";

import { STATUS_CONFIG, PRIORITY_CONFIG } from "../../constants/issues";

import { formatDisplayDate } from "../../utils/dates";
import { getSectionLabel } from "../../utils/issues";

const props = defineProps({
  issues: {
    type: Array,
    required: true,
  },
  page: {
    type: Number,
    required: true,
  },
  rows: {
    type: Number,
    required: true,
  },
  totalRecords: {
    type: Number,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["page-change"]);

const expandedIssues = ref([]);

// Cierra los desplegables cuando se actualiza el listado.
watch(
  () => props.issues,
  () => {
    expandedIssues.value = [];
  },
);
</script>

<style src="./IssuesTable.css" scoped></style>
