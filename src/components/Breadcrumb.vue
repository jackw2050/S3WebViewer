<template>
  <nav class="breadcrumb" aria-label="Folder navigation">
    <button
      class="breadcrumb__item"
      :class="{ 'breadcrumb__item--current': currentPath === '' }"
      @click="navigate('')"
    >
      🪣 Root
    </button>

    <template v-for="(segment, index) in segments" :key="segment.path">
      <span class="breadcrumb__sep" aria-hidden="true">/</span>
      <button
        class="breadcrumb__item"
        :class="{ 'breadcrumb__item--current': index === segments.length - 1 }"
        @click="navigate(segment.path)"
      >
        {{ segment.label }}
      </button>
    </template>
  </nav>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  currentPath: { type: String, default: "" }
});

const emit = defineEmits(["navigate"]);

// Build breadcrumb segments from the current S3 prefix path
const segments = computed(() => {
  if (!props.currentPath) return [];
  // Remove trailing slash, split on /
  const parts = props.currentPath.replace(/\/$/, "").split("/");
  return parts.map((label, index) => ({
    label,
    path: parts.slice(0, index + 1).join("/") + "/"
  }));
});

function navigate(path) {
  emit("navigate", path);
}
</script>
