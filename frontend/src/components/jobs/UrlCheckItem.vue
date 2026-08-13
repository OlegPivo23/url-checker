<script setup lang="ts">
import type { UrlCheck } from '../../types/jobs'
import StatusBadge from '../ui/StatusBadge.vue'

defineProps<{ item: UrlCheck }>()

function formatDuration(value: number | null): string {
  return value === null ? '—' : `${value} мс`
}
</script>

<template>
  <article class="url-check">
    <div class="url-check__main">
      <StatusBadge :status="item.status" />
      <a class="url-check__url" :href="item.url" target="_blank" rel="noreferrer">
        {{ item.url }}
      </a>
    </div>
    <div class="url-check__meta">
      <strong v-if="item.httpStatus">HTTP {{ item.httpStatus }}</strong>
      <span v-if="item.error" class="url-check__error">{{ item.error }}</span>
      <span>{{ formatDuration(item.durationMs) }}</span>
    </div>
  </article>
</template>

<style scoped lang="scss">
.url-check {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 16px;
  border: 1px solid #e3e9ec;
  border-radius: 12px;
  padding: 14px;

  &__main,
  &__meta {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  &__main {
    min-width: 0;
  }

  &__url {
    overflow: hidden;
    color: #234657;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__meta {
    justify-content: flex-end;
    color: #788591;
    font-size: 12px;
  }

  &__error {
    color: #b23a3a;
  }
}

@media (max-width: 850px) {
  .url-check {
    grid-template-columns: 1fr;

    &__meta {
      justify-content: flex-start;
      flex-wrap: wrap;
    }
  }
}
</style>
