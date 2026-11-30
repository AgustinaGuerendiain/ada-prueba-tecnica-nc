<template>
  <div class="issues-list-filters">
    <div class="issues-list-filters__fields">
      <div class="issues-list-filters__field">
        <label for="issueSearch">Buscar</label>

        <IconField>
          <InputIcon class="pi pi-search" />

          <InputText
            id="issueSearch"
            v-model="searchQuery"
            placeholder="Título o descripción"
            fluid
          />
        </IconField>
      </div>

      <div class="issues-list-filters__field">
        <label for="issueStatus">Estado</label>

        <Select
          v-model="selectedStatus"
          inputId="issueStatus"
          :options="statusOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Todos"
          showClear
          fluid
        />
      </div>

      <div class="issues-list-filters__field">
        <label for="issuePriority">Prioridad</label>

        <Select
          v-model="selectedPriority"
          inputId="issuePriority"
          :options="priorityOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Todas"
          showClear
          fluid
        />
      </div>
    </div>

    <div class="issues-list-filters__actions">
      <div class="issues-list-filters__checkbox">
        <Checkbox
          v-model="onlyOverdue"
          inputId="onlyOverdue"
          binary
          :disabled="onlyClosed"
        />

        <label for="onlyOverdue">Solo vencidas</label>
      </div>

      <Button
        label="Limpiar filtros"
        icon="pi pi-filter-slash"
        severity="secondary"
        variant="text"
        size="small"
        :disabled="!hasFilters"
        @click="emit('reset')"
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

import Select from "primevue/select";
import InputText from "primevue/inputtext";
import IconField from "primevue/iconfield";
import InputIcon from "primevue/inputicon";
import Button from "primevue/button";
import Checkbox from "primevue/checkbox";

import { STATUS_CONFIG, PRIORITY_CONFIG } from "../../constants/issues";

defineProps({
  onlyClosed: {
    type: Boolean,
    default: false,
  },
});

const selectedStatus = defineModel("selectedStatus");
const selectedPriority = defineModel("selectedPriority");
const searchQuery = defineModel("searchQuery");
const onlyOverdue = defineModel("onlyOverdue");

const emit = defineEmits(["reset"]);

const statusOptions = Object.entries(STATUS_CONFIG).map(([value, config]) => ({
  value,
  label: config.label,
}));

const priorityOptions = Object.entries(PRIORITY_CONFIG).map(
  ([value, config]) => ({
    value,
    label: config.label,
  }),
);

const hasFilters = computed(
  () =>
    Boolean(selectedStatus.value) ||
    Boolean(selectedPriority.value) ||
    Boolean(searchQuery.value.trim()) ||
    onlyOverdue.value,
);
</script>

<style src="./IssuesListFilters.css" scoped></style>
