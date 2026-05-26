<template>
  <div class="file-browser">
    <!-- Toolbar: search + stats -->
    <div class="file-browser__toolbar">
      <input
        v-model="filter"
        class="file-browser__search"
        type="search"
        placeholder="Filter files..."
        aria-label="Filter files"
      />
      <span class="file-browser__stats">
        {{ filteredFolders.length + filteredFiles.length }} items
        <template v-if="totalSize"> · {{ formatSize(totalSize) }}</template>
      </span>
    </div>

    <!-- Breadcrumb -->
    <Breadcrumb :current-path="currentPath" @navigate="navigateTo" />

    <!-- Loading -->
    <div v-if="loading" class="loading" role="status" aria-live="polite">
      <div class="spinner" aria-hidden="true"></div>
      Loading...
    </div>

    <!-- Error -->
    <div v-else-if="error" class="error-banner" role="alert">
      ⚠️ {{ error }}
    </div>

    <!-- Empty -->
    <div v-else-if="filteredFolders.length === 0 && filteredFiles.length === 0" class="empty-state">
      {{ filter ? "No items match your filter." : "This folder is empty." }}
    </div>

    <!-- File list -->
    <ul v-else class="file-list" role="list">
      <!-- Folders -->
      <li
        v-for="folder in filteredFolders"
        :key="folder"
        class="file-list__item"
        role="listitem"
      >
        <FileIcon :filename="folderName(folder)" :is-folder="true" />
        <div class="file-list__name">
          <button
            class="file-list__name-text file-list__name--folder"
            @click="navigateTo(folder)"
            :aria-label="`Open folder ${folderName(folder)}`"
          >
            {{ folderName(folder) }}
          </button>
        </div>
        <div class="file-list__meta">
          <span>Folder</span>
        </div>
      </li>

      <!-- Files -->
      <li
        v-for="file in filteredFiles"
        :key="file.Key"
        class="file-list__item"
        role="listitem"
      >
        <FileIcon :filename="fileName(file.Key)" />
        <div class="file-list__name">
          <button
            class="file-list__name-text file-list__name--file"
            @click="openViewer(file)"
            :aria-label="`View file ${fileName(file.Key)}`"
          >
            {{ fileName(file.Key) }}
          </button>
        </div>
        <div class="file-list__meta">
          <span>{{ formatSize(file.Size) }}</span>
          <span>{{ formatDate(file.LastModified) }}</span>
        </div>
        <div class="file-list__actions">
          <button
            class="btn-icon"
            @click="downloadFile(file)"
            :aria-label="`Download ${fileName(file.Key)}`"
            title="Download"
          >
            ⬇️
          </button>
        </div>
      </li>
    </ul>
  </div>

  <!-- File Viewer Modal -->
  <FileViewer
    v-if="viewerFile"
    :file="viewerFile"
    @close="viewerFile = null"
  />
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";
import Breadcrumb from "./Breadcrumb.vue";
import FileIcon from "./FileIcon.vue";
import FileViewer from "./FileViewer.vue";

// ── S3 client (anonymous — relies on public bucket policy) ──────────────────
const s3 = new S3Client({
  region: window.S3_CONFIG?.region ?? "us-east-1",
  credentials: {
    accessKeyId: "ANONYMOUS",
    secretAccessKey: "ANONYMOUS"
  }
});

// ── State ────────────────────────────────────────────────────────────────────
const currentPath = ref("");
const folders = ref([]);
const files = ref([]);
const loading = ref(false);
const error = ref("");
const filter = ref("");
const viewerFile = ref(null);

// ── Computed ─────────────────────────────────────────────────────────────────
const filteredFolders = computed(() => {
  if (!filter.value) return folders.value;
  const q = filter.value.toLowerCase();
  return folders.value.filter(f => folderName(f).toLowerCase().includes(q));
});

const filteredFiles = computed(() => {
  if (!filter.value) return files.value;
  const q = filter.value.toLowerCase();
  return files.value.filter(f => fileName(f.Key).toLowerCase().includes(q));
});

const totalSize = computed(() =>
  files.value.reduce((sum, f) => sum + (f.Size ?? 0), 0)
);

// ── Navigation ───────────────────────────────────────────────────────────────
function navigateTo(path) {
  currentPath.value = path;
  filter.value = "";
}

watch(currentPath, () => loadObjects(), { immediate: false });
onMounted(() => loadObjects());

// ── S3 listing ───────────────────────────────────────────────────────────────
async function loadObjects() {
  loading.value = true;
  error.value = "";
  folders.value = [];
  files.value = [];

  try {
    let continuationToken = undefined;

    do {
      const response = await s3.send(new ListObjectsV2Command({
        Bucket: window.S3_CONFIG.bucketName,
        Prefix: currentPath.value,
        Delimiter: "/",
        ContinuationToken: continuationToken
      }));

      // Collect sub-folders (common prefixes)
      (response.CommonPrefixes ?? []).forEach(p => {
        folders.value.push(p.Prefix);
      });

      // Collect files (exclude the folder key itself)
      (response.Contents ?? []).forEach(obj => {
        if (obj.Key !== currentPath.value) {
          files.value.push(obj);
        }
      });

      continuationToken = response.IsTruncated
        ? response.NextContinuationToken
        : undefined;

    } while (continuationToken);

  } catch (err) {
    if (err.name === "NoSuchBucket") {
      error.value = `Bucket "${window.S3_CONFIG.bucketName}" not found. Check config.js.`;
    } else if (err.name === "AccessDenied" || err.$metadata?.httpStatusCode === 403) {
      error.value = "Access denied. Check the bucket policy and CORS configuration. See docs/AWS_SETUP.md.";
    } else {
      error.value = `Failed to load objects: ${err.message}`;
    }
  } finally {
    loading.value = false;
  }
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function folderName(prefix) {
  // "photos/vacation/" → "vacation"
  const trimmed = prefix.replace(/\/$/, "");
  return trimmed.split("/").pop();
}

function fileName(key) {
  return key.split("/").pop();
}

function formatSize(bytes) {
  if (bytes == null) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

function formatDate(date) {
  if (!date) return "";
  return new Date(date).toLocaleDateString(undefined, {
    year: "numeric", month: "short", day: "numeric"
  });
}

function getObjectUrl(key) {
  const { bucketName, region } = window.S3_CONFIG;
  const encodedKey = key.split("/").map(encodeURIComponent).join("/");
  return `https://${bucketName}.s3.${region}.amazonaws.com/${encodedKey}`;
}

function openViewer(file) {
  viewerFile.value = {
    key: file.Key,
    name: fileName(file.Key),
    size: file.Size,
    lastModified: file.LastModified,
    url: getObjectUrl(file.Key)
  };
}

function downloadFile(file) {
  const url = getObjectUrl(file.Key);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName(file.Key);
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
</script>
