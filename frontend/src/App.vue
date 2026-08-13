<script setup lang="ts">
import { onBeforeUnmount, onMounted } from "vue";
import CreateJobForm from "./components/CreateJobForm.vue";
import JobDetails from "./components/JobDetails.vue";
import JobList from "./components/JobList.vue";
import { useJobsStore, useJobsStoreRef } from "./stores/useJobsStore";

const { error } = useJobsStoreRef();
const { loadJobs, stopPolling } = useJobsStore();

onMounted(() => void loadJobs());
onBeforeUnmount(stopPolling);
</script>

<template>
  <main class="app">
    <header class="app__header">
      <div>
        <h1>Асинхронная проверка ссылок</h1>
      </div>
    </header>

    <div v-if="error" class="app__error">{{ error }}</div>
    <div class="app__workspace">
      <aside class="app__sidebar">
        <CreateJobForm />
        <JobList />
      </aside>
      <JobDetails />
    </div>
  </main>
</template>

<style scoped lang="scss">
.app {
  width: min(1440px, 100%);
  margin: auto;
  padding: 40px;
}

.app__header {
  display: flex;
  align-items: end;
  justify-content: space-between;
  margin-bottom: 28px;
}

.app__header {
  h1 {
    margin: 6px 0 0;
    color: #101822;
    font-size: clamp(28px, 4vw, 46px);
    letter-spacing: -0.04em;
  }

  > p {
    color: #758291;
    font-size: 13px;
  }
}

.app__error {
  margin-bottom: 18px;
  border: 1px solid #f0caca;
  border-radius: 12px;
  padding: 12px 16px;
  color: #b23a3a;
  background: #fff3f3;
  white-space: pre-line;
}

.app__workspace {
  display: grid;
  grid-template-columns: minmax(290px, 390px) 1fr;
  gap: 20px;
  align-items: start;
}

.app__sidebar {
  display: grid;
  gap: 20px;
}

@media (max-width: 850px) {
  .app {
    padding: 24px 16px;
  }

  .app__header {
    display: block;
  }

  .app__header {
    > p {
      margin-top: 10px;
    }
  }

  .app__workspace {
    grid-template-columns: 1fr;
  }
}
</style>
