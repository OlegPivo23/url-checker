<script setup lang="ts">
import { useJobsStore, useJobsStoreRef } from "../stores/useJobsStore";
import JobListItem from "./jobs/JobListItem.vue";

const { jobs, activeJobId, isJobsLoading, cancellingJobIds } =
  useJobsStoreRef();
const { selectJob, cancelJob } = useJobsStore();
</script>

<template>
  <section class="job-list">
    <div class="job-list__header">
      <div>
        <p class="job-list__eyebrow">История</p>
        <h2 class="job-list__title">Последние задания</h2>
      </div>
      <span v-if="isJobsLoading" class="job-list__hint">Обновление…</span>
    </div>

    <p v-if="!jobs.length && !isJobsLoading" class="job-list__empty">
      Заданий пока нет
    </p>
    <div v-else class="job-list__items">
      <JobListItem
        v-for="job in jobs"
        :key="job.id"
        :job="job"
        :active="job.id === activeJobId"
        :cancelling="cancellingJobIds.includes(job.id)"
        @select="selectJob"
        @cancel="cancelJob"
      />
    </div>
  </section>
</template>

<style scoped lang="scss">
.job-list {
  border: 1px solid #dce4e9;
  border-radius: 18px;
  padding: 22px;
  background: #fff;
  box-shadow: 0 12px 30px rgba(28, 43, 55, 0.06);
}

.job-list__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.job-list__eyebrow {
  margin: 0;
  color: #147d70;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.16em;
}

.job-list__title {
  margin: 4px 0 0;
  font-size: 20px;
}

.job-list__hint,
.job-list__date {
  color: #758291;
  font-size: 13px;
}

.job-list__items {
  display: grid;
  gap: 9px;
  margin-top: 16px;
  max-height: 440px;
  overflow: auto;
}

.job-list__empty {
  padding: 35px 10px;
  color: #7a8792;
  text-align: center;
}
</style>
