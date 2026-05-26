<template>
  <!-- Overlay — click outside to close -->
  <div
    class="viewer-overlay"
    role="dialog"
    aria-modal="true"
    :aria-label="`Viewing ${file.name}`"
    @click.self="$emit('close')"
    @keydown.esc="$emit('close')"
    tabindex="-1"
    ref="overlayRef"
  >
    <div class="viewer-modal">
      <!-- Header -->
      <div class="viewer-header">
        <FileIcon :filename="file.name" />
        <span class="viewer-header__title" :title="file.key">{{ file.name }}</span>
        <button
          class="btn-icon"
          @click="downloadFile"
          title="Download"
          aria-label="Download file"
        >
          ⬇️ Download
        </button>
        <button
          class="btn-icon"
          @click="$emit('close')"
          title="Close"
          aria-label="Close viewer"
        >
          ✕
        </button>
      </div>

      <!-- Body -->
      <div class="viewer-body" :class="{ 'viewer-body--light': isLight }">

        <!-- Loading -->
        <div v-if="loading" class="loading">
          <div class="spinner"></div>
          Loading...
        </div>

        <!-- Error -->
        <div v-else-if="fetchError" class="viewer-unknown">
          <span style="font-size:2rem">⚠️</span>
          <p>{{ fetchError }}</p>
          <button class="btn-primary" @click="downloadFile">Download instead</button>
        </div>

        <!-- Image -->
        <img
          v-else-if="fileType === 'image'"
          :src="file.url"
          :alt="file.name"
          @error="fetchError = 'Could not load image.'"
        />

        <!-- Video -->
        <video
          v-else-if="fileType === 'video'"
          controls
          :src="file.url"
          @error="fetchError = 'Could not load video.'"
        >
          Your browser does not support the video element.
        </video>

        <!-- Audio -->
        <audio
          v-else-if="fileType === 'audio'"
          controls
          :src="file.url"
          @error="fetchError = 'Could not load audio.'"
        >
          Your browser does not support the audio element.
        </audio>

        <!-- PDF -->
        <iframe
          v-else-if="fileType === 'pdf'"
          :src="file.url"
          :title="file.name"
          @error="fetchError = 'Could not load PDF.'"
        ></iframe>

        <!-- Text / Code -->
        <pre v-else-if="fileType === 'text'"><code ref="codeRef" :class="highlightClass">{{ textContent }}</code></pre>

        <!-- Unknown -->
        <div v-else class="viewer-unknown">
          <span style="font-size:2.5rem">📎</span>
          <p>Preview not available for this file type.</p>
          <button class="btn-primary" @click="downloadFile">⬇️ Download</button>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from "vue";
import FileIcon from "./FileIcon.vue";

const props = defineProps({
  file: { type: Object, required: true }
});

const emit = defineEmits(["close"]);

// ── File type detection ───────────────────────────────────────────────────────
const IMAGE_EXTS = ["jpg","jpeg","png","gif","svg","webp","bmp","ico"];
const VIDEO_EXTS = ["mp4","webm","ogg","mov","avi","mkv"];
const AUDIO_EXTS = ["mp3","wav","flac","aac","m4a"];
const PDF_EXTS   = ["pdf"];
const TEXT_EXTS  = ["txt","md","json","xml","yaml","yml","csv","log",
                    "js","ts","py","html","css","sh","sql","ini","cfg","toml","jsx","tsx","vue"];

const ext = computed(() => props.file.name.split(".").pop().toLowerCase());

const fileType = computed(() => {
  if (IMAGE_EXTS.includes(ext.value)) return "image";
  if (VIDEO_EXTS.includes(ext.value)) return "video";
  if (AUDIO_EXTS.includes(ext.value)) return "audio";
  if (PDF_EXTS.includes(ext.value))   return "pdf";
  if (TEXT_EXTS.includes(ext.value))  return "text";
  return "unknown";
});

// Light background for text/pdf
const isLight = computed(() =>
  fileType.value === "text" || fileType.value === "pdf" || fileType.value === "unknown"
);

// highlight.js language class
const highlightClass = computed(() => {
  const map = {
    js: "language-javascript", ts: "language-typescript",
    py: "language-python", html: "language-html",
    css: "language-css", json: "language-json",
    xml: "language-xml", yaml: "language-yaml",
    yml: "language-yaml", sh: "language-bash",
    sql: "language-sql", md: "language-markdown",
    vue: "language-html", jsx: "language-javascript",
    tsx: "language-typescript", toml: "language-ini"
  };
  return map[ext.value] ?? "language-plaintext";
});

// ── State ─────────────────────────────────────────────────────────────────────
const loading = ref(false);
const fetchError = ref("");
const textContent = ref("");
const overlayRef = ref(null);
const codeRef = ref(null);

// ── Fetch text content ────────────────────────────────────────────────────────
async function fetchText() {
  if (fileType.value !== "text") return;
  loading.value = true;
  fetchError.value = "";
  try {
    const response = await fetch(props.file.url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    textContent.value = await response.text();
    await nextTick();
    if (codeRef.value && window.hljs) {
      window.hljs.highlightElement(codeRef.value);
    }
  } catch (err) {
    fetchError.value = `Could not load file: ${err.message}`;
  } finally {
    loading.value = false;
  }
}

// ── Download ──────────────────────────────────────────────────────────────────
function downloadFile() {
  const a = document.createElement("a");
  a.href = props.file.url;
  a.download = props.file.name;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// ── Lifecycle ─────────────────────────────────────────────────────────────────
onMounted(() => {
  fetchText();
  // Focus the overlay so Escape key works
  nextTick(() => overlayRef.value?.focus());
});

watch(() => props.file, () => {
  textContent.value = "";
  fetchError.value = "";
  fetchText();
});
</script>
