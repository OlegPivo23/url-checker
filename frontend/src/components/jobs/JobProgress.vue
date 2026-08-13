<script setup lang="ts">
import { computed } from 'vue'
import type { JobDetails } from '../../types/jobs'
import StatusBadge from '../ui/StatusBadge.vue'

const props = defineProps<{ job: JobDetails }>()

const processedCount = computed(
  () =>
    props.job.urls.filter((item) =>
      ['success', 'error', 'cancelled'].includes(item.status),
    ).length,
)

const progress = computed(() =>
  props.job.urls.length
    ? Math.round((processedCount.value / props.job.urls.length) * 100)
    : 0,
)
</script>

<template>
  <div class="job-progress">
    <header class="job-progress__header">
      <p class="job-progress__eyebrow">Активное задание</p>
      <div class="job-progress__title-row">
        <h2 class="job-progress__title">
          {{ processedCount }} из {{ job.urls.length }} обработано
        </h2>
        <StatusBadge :status="job.status" />
      </div>
    </header>
    <div class="job-progress__track">
      <div class="job-progress__value" :style="{ width: `${progress}%` }" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.job-progress {
  &__eyebrow {
    margin: 0;
    color: #147d70;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.16em;
  }

  &__title-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  &__title {
    margin: 4px 0 0;
    font-size: 20px;
  }

  &__track {
    height: 8px;
    margin: 20px 0;
    overflow: hidden;
    border-radius: 99px;
    background: #e8eef1;
  }

  &__value {
    height: 100%;
    border-radius: inherit;
    background: #168b7d;
    transition: width 0.3s ease;
  }
}
</style>
