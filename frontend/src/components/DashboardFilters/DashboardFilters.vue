<template>
  <Panel :header="panelTitle" v-model:collapsed="collapsed" toggleable>
    <template #toggleicon="{ collapsed }">
      <i
        :class="collapsed ? 'pi pi-chevron-down' : 'pi pi-chevron-up'"
        aria-hidden="true"
      ></i>
    </template>

    <div class="dashboard-filters">
      <div class="dashboard-filters__field">
        <label for="hotel">Hotel</label>

        <Select
          v-model="selectedHotel"
          inputId="hotel"
          :options="hotels"
          optionLabel="nombre"
          optionValue="id"
          placeholder="Todos los hoteles"
          showClear
          fluid
        />
      </div>

      <div class="dashboard-filters__field">
        <label for="section">Sección</label>

        <Select
          v-model="selectedSection"
          inputId="section"
          :options="SECTION_OPTIONS"
          optionLabel="label"
          optionValue="value"
          placeholder="Todas las secciones"
          showClear
          fluid
        />
      </div>

      <div class="dashboard-filters__field">
        <label for="dateRange">Fecha de apertura</label>

        <DatePicker
          v-model="selectedDateRange"
          inputId="dateRange"
          selectionMode="range"
          dateFormat="dd/mm/yy"
          placeholder="Seleccionar período"
          :manualInput="false"
          showIcon
          showClear
          fluid
        />
      </div>
    </div>

    <div class="dashboard-filters__actions">
      <Button
        label="Limpiar filtros"
        icon="pi pi-filter-slash"
        variant="text"
        size="small"
        :disabled="!selectedHotel && !selectedSection && !selectedDateRange"
        @click="emit('reset')"
      />
    </div>
  </Panel>
</template>

<script setup>
import { ref, computed } from "vue";
import Panel from "primevue/panel";
import Select from "primevue/select";
import DatePicker from "primevue/datepicker";
import Button from "primevue/button";

import { SECTION_OPTIONS } from "../../constants/issues";

defineProps({
  hotels: {
    type: Array,
    required: true,
  },
});

const selectedHotel = defineModel("selectedHotel", {
  type: Number,
  default: null,
});

const selectedSection = defineModel("selectedSection", {
  type: String,
  default: null,
});

const selectedDateRange = defineModel("selectedDateRange", {
  type: Array,
  default: null,
});

const emit = defineEmits(["reset"]);

const collapsed = ref(window.matchMedia("(max-width: 767px)").matches);

const activeFilterCount = computed(() => {
  const [startDate, endDate] = selectedDateRange.value ?? [];

  return [
    selectedHotel.value !== null,
    selectedSection.value !== null,
    Boolean(startDate && endDate),
  ].filter(Boolean).length;
});

const panelTitle = computed(() =>
  activeFilterCount.value
    ? `Filtros generales (${activeFilterCount.value})`
    : "Filtros generales",
);
</script>

<style src="./DashboardFilters.css" scoped></style>
