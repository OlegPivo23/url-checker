<script setup lang="ts">
import type { JobStatus, UrlCheckStatus } from '../../types/jobs'

defineProps<{ status: JobStatus | UrlCheckStatus }>()
</script>

<template>
  <span class="status-badge" :data-status="status">{{ status }}</span>
</template>

<style scoped lang="scss">
.status-badge {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  border-radius: 999px;
  padding: 4px 8px;
  color: #5f6d78;
  background: #edf1f3;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;

  &[data-status='success'],
  &[data-status='completed'] {
    color: #0c7650;
    background: #dff7ec;
  }

  &[data-status='error'],
  &[data-status='failed'] {
    color: #a43333;
    background: #ffe5e5;
  }

  &[data-status='in_progress'] {
    color: #95620b;
    background: #fff1c7;
  }

  &[data-status='cancelled'] {
    color: #6e5a88;
    background: #eee7f8;
  }
}
</style>
