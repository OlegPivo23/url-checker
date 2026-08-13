<script setup lang="ts">
import { ref } from "vue";
import { useJobsStore, useJobsStoreRef } from "../stores/useJobsStore";

const { isCreating } = useJobsStoreRef();
const { createJob } = useJobsStore();
const urlsText = ref("");
const validationError = ref<string | null>(null);

async function submit(): Promise<void> {
  const urls = urlsText.value
    .split("\n")
    .map((url) => url.trim())
    .filter(Boolean);

  if (!urls.length) {
    validationError.value = "Добавьте хотя бы один URL";
    return;
  }

  validationError.value = null;
  const isCreated = await createJob(urls);
  if (isCreated) urlsText.value = "";
}
</script>

<template>
  <section class="create-job">
    <div class="create-job__header">
      <div>
        <p class="create-job__eyebrow">Новая проверка</p>
        <h2 class="create-job__title">Добавьте URL</h2>
      </div>
      <span class="create-job__hint">Один адрес на строку</span>
    </div>
    <form class="create-job__form" @submit.prevent="submit">
      <textarea
        class="create-job__textarea"
        v-model="urlsText"
        rows="6"
        placeholder="https://example.com, localhost ссылки не поддерживаются"
      />
      <p v-if="validationError" class="create-job__error">
        {{ validationError }}
      </p>
      <button class="create-job__submit" type="submit" :disabled="isCreating">
        {{ isCreating ? "Создаём задание…" : "Запустить проверку" }}
      </button>
    </form>
  </section>
</template>

<style scoped lang="scss">
.create-job {
  border: 1px solid #dce4e9;
  border-radius: 18px;
  padding: 22px;
  background: #fff;
  box-shadow: 0 12px 30px rgba(28, 43, 55, 0.06);
}

.create-job__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.create-job__eyebrow {
  margin: 0;
  color: #147d70;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.16em;
}

.create-job__title {
  margin: 4px 0 0;
  font-size: 20px;
}

.create-job__hint {
  color: #758291;
  font-size: 13px;
}

.create-job__form {
  display: grid;
  gap: 12px;
  margin-top: 18px;
}

.create-job__textarea {
  width: 100%;
  resize: none;
  border: 1px solid #cfd9df;
  border-radius: 12px;
  padding: 13px;
  background: #f8fafb;
  color: #1b2430;
  line-height: 1.5;
  outline: none;
}

.create-job__textarea {
  &:focus {
    border-color: #168b7d;
    box-shadow: 0 0 0 3px rgba(22, 139, 125, 0.12);
  }
}

.create-job__submit {
  border: 0;
  border-radius: 11px;
  padding: 11px 16px;
  color: white;
  background: #147d70;
  font-weight: 750;
}

.create-job__error {
  margin: -4px 0 0;
  color: #b23a3a;
  font-size: 13px;
}
</style>
