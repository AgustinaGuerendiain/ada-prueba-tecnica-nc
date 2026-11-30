<template>
  <section class="dashboard-filters" aria-labelledby="context-heading">
    <div class="dashboard-filters__heading">
      <h2 id="context-heading">Contexto de consulta</h2>

      <Button
        label="Limpiar filtros"
        icon="pi pi-filter-slash"
        variant="outlined"
        size="small"
        :disabled="!hasFilters"
        @click="emit('reset')"
      />
    </div>

    <div class="dashboard-filters__fields">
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
          placeholder="Todo el período"
          :manualInput="false"
          showIcon
          showClear
          fluid
          hideOnRangeSelection
        />

        <small v-if="selectedDateRange?.[0] && !selectedDateRange?.[1]">
          Selecciona también la fecha de fin.
        </small>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from "vue";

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

const hasFilters = computed(
  () =>
    selectedHotel.value != null ||
    selectedSection.value != null ||
    Boolean(selectedDateRange.value?.[0]),
);
</script>

<style src="./DashboardFilters.css" scoped></style>
