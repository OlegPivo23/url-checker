<script setup lang="ts">
import { useJobsStoreRef } from "../stores/useJobsStore";
import JobProgress from "./jobs/JobProgress.vue";
import UrlCheckItem from "./jobs/UrlCheckItem.vue";

const { activeJob, isDetailsLoading } = useJobsStoreRef();
</script>

<template>
  <section class="job-details">
    <div v-if="!activeJob && !isDetailsLoading" class="job-details__empty">
      Выберите задание, чтобы увидеть результаты
    </div>
    <div v-else-if="isDetailsLoading && !activeJob" class="job-details__empty">
      Загружаем детали…
    </div>
    <template v-else-if="activeJob">
      <JobProgress :job="activeJob" />
      <div class="job-details__results">
        <UrlCheckItem
          v-for="item in activeJob.urls"
          :key="item.url"
          :item="item"
        />
      </div>
    </template>
  </section>
</template>

<style scoped lang="scss">
.job-details {
  min-height: 540px;
  border: 1px solid #dce4e9;
  border-radius: 18px;
  padding: 26px;
  background: #fff;
  box-shadow: 0 12px 30px rgba(28, 43, 55, 0.06);
}

.job-details__results {
  display: grid;
  gap: 9px;
}

.job-details__empty {
  display: grid;
  min-height: 480px;
  padding: 35px 10px;
  color: #7a8792;
  text-align: center;
  place-items: center;
}
</style>
