<template>
  <header class="app-header">
    <div class="app-header__logo">
      🪣 S3 Web Viewer
    </div>
    <span v-if="bucketName" class="app-header__bucket">{{ bucketName }}</span>
  </header>

  <main class="app-main">
    <div v-if="configError" class="error-banner">
      ⚠️ {{ configError }}
    </div>
    <FileBrowser v-else />
  </main>
</template>

<script setup>
import { ref, onMounted } from "vue";
import FileBrowser from "./components/FileBrowser.vue";

const bucketName = ref("");
const configError = ref("");

onMounted(() => {
  if (!window.S3_CONFIG || !window.S3_CONFIG.bucketName) {
    configError.value =
      "config.js not found or missing bucketName. Copy public/config.example.js to public/config.js and fill in your bucket details.";
    return;
  }
  bucketName.value = window.S3_CONFIG.bucketName;
});
</script>
