<script setup lang="ts">
import type { JobSummary } from '../../types/jobs'
import StatusBadge from '../ui/StatusBadge.vue'

defineProps<{
  job: JobSummary
  active: boolean
  cancelling: boolean
}>()

const emit = defineEmits<{
  select: [id: string]
  cancel: [id: string]
}>()

function isCancellable(status: string): boolean {
  return status === 'pending' || status === 'in_progress'
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'short',
    timeStyle: 'medium',
  }).format(new Date(value))
}
</script>

<template>
  <article class="job-card" :class="{ 'job-card--active': active }">
    <button class="job-card__select" type="button" @click="emit('select', job.id)">
      <div class="job-card__header">
        <code class="job-card__id">{{ job.id.slice(0, 8) }}</code>
        <StatusBadge :status="job.status" />
      </div>
      <time class="job-card__date">{{ formatDate(job.createdAt) }}</time>
      <div class="job-card__stats">
        <span>{{ job.totalUrls }} URL</span>
        <span class="job-card__stat job-card__stat--success">
          {{ job.statistics.success }} успешно
        </span>
        <span class="job-card__stat job-card__stat--error">
          {{ job.statistics.error }} ошибок
        </span>
      </div>
    </button>
    <button
      v-if="isCancellable(job.status)"
      class="job-card__cancel"
      type="button"
      :disabled="cancelling"
      @click="emit('cancel', job.id)"
    >
      {{ cancelling ? 'Отменяем…' : 'Отменить' }}
    </button>
  </article>
</template>

<style scoped lang="scss">
.job-card {
  width: 100%;
  border: 1px solid #e0e7eb;
  border-radius: 12px;
  background: #fbfcfd;

  &:hover,
  &--active {
    border-color: #168b7d;
    background: #f1faf8;
  }

  &__select {
    width: 100%;
    border: 0;
    padding: 13px;
    color: inherit;
    text-align: left;
    background: transparent;
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  &__id {
    color: #263746;
    font-weight: 700;
  }

  &__date {
    color: #758291;
    font-size: 13px;
  }

  &__stats {
    display: flex;
    flex-wrap: wrap;
    gap: 9px;
    margin-top: 9px;
    color: #687684;
    font-size: 12px;
  }

  &__stat {
    &--success { color: #147d54; }
    &--error { color: #b23a3a; }
  }

  &__cancel {
    width: calc(100% - 26px);
    margin: 0 13px 13px;
    border: 1px solid #efcccc;
    border-radius: 9px;
    padding: 7px 10px;
    color: #a13636;
    background: #fff3f3;
    font-size: 12px;
    font-weight: 750;
  }
}
</style>
