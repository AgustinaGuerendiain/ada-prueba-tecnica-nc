<template>
  <Card
    class="kpi-card"
    :class="[`kpi-card--${variant}`, { 'kpi-card--active': active }]"
    role="button"
    tabindex="0"
    :aria-pressed="active"
    @click="emit('select')"
    @keydown.enter.prevent="emit('select')"
    @keydown.space.prevent="emit('select')"
  >
    <template #title>
      <div class="kpi-card__heading">
        <span>{{ title }}</span>
        <i :class="icon" aria-hidden="true"></i>
      </div>
    </template>

    <template #content>
      <span class="kpi-card__value">{{ value }}</span>
    </template>

    <template #footer>
      <div class="kpi-card__action">
        <span>{{ action }}</span>
        <i class="pi pi-arrow-right" aria-hidden="true"></i>
      </div>
    </template>
  </Card>
</template>

<script setup>
import Card from "primevue/card";

defineProps({
  title: {
    type: String,
    required: true,
  },
  value: {
    type: Number,
    required: true,
  },
  icon: {
    type: String,
    required: true,
  },
  variant: {
    type: String,
    default: "neutral",
  },
  action: {
    type: String,
    required: true,
  },
  active: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["select"]);
</script>

<style src="./KpiCard.css" scoped></style>
