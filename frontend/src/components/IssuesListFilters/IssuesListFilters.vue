<template>
  <div class="issues-list-filters">
    <div class="issues-list-filters__fields">
      <IconField>
        <InputIcon class="pi pi-search" />

        <InputText
          v-model="searchQuery"
          placeholder="Buscar por título o ID"
          aria-label="Buscar por título o ID"
          fluid
        />
      </IconField>

      <MultiSelect
        v-model="selectedStatuses"
        :options="statusOptions"
        optionLabel="label"
        optionValue="value"
        placeholder="Todos los estados"
        aria-label="Filtrar por estado"
        :maxSelectedLabels="3"
        showClear
        fluid
      />

      <Select
        v-model="selectedPriority"
        :options="priorityOptions"
        optionLabel="label"
        optionValue="value"
        placeholder="Todas las prioridades"
        aria-label="Filtrar por prioridad"
        showClear
        fluid
      />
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
        variant="text"
        size="small"
        :disabled="
          !selectedStatuses?.length &&
          !selectedPriority &&
          !searchQuery &&
          !onlyOverdue
        "
        @click="emit('reset')"
      />
    </div>
  </div>
</template>

<script setup>
import MultiSelect from "primevue/multiselect";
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

const selectedStatuses = defineModel("selectedStatuses");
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
</script>

<style src="./IssuesListFilters.css" scoped></style>
