<template>
  <span class="file-icon" :title="type">{{ icon }}</span>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  filename: { type: String, default: "" },
  isFolder: { type: Boolean, default: false }
});

const IMAGE_EXTS = ["jpg","jpeg","png","gif","svg","webp","bmp","ico"];
const VIDEO_EXTS = ["mp4","webm","ogg","mov","avi","mkv"];
const AUDIO_EXTS = ["mp3","wav","flac","aac","m4a"];
const PDF_EXTS   = ["pdf"];
const CODE_EXTS  = ["js","ts","py","html","css","sh","sql","json","xml","yaml","yml","toml","ini","cfg"];
const DOC_EXTS   = ["doc","docx","xls","xlsx","ppt","pptx"];
const ARCHIVE_EXTS = ["zip","tar","gz","rar","7z"];

const type = computed(() => {
  if (props.isFolder) return "folder";
  const ext = props.filename.split(".").pop().toLowerCase();
  if (IMAGE_EXTS.includes(ext)) return "image";
  if (VIDEO_EXTS.includes(ext)) return "video";
  if (AUDIO_EXTS.includes(ext)) return "audio";
  if (PDF_EXTS.includes(ext))   return "pdf";
  if (CODE_EXTS.includes(ext))  return "code";
  if (DOC_EXTS.includes(ext))   return "document";
  if (ARCHIVE_EXTS.includes(ext)) return "archive";
  return "file";
});

const icon = computed(() => {
  const icons = {
    folder:   "📁",
    image:    "🖼️",
    video:    "🎬",
    audio:    "🎵",
    pdf:      "📄",
    code:     "💻",
    document: "📝",
    archive:  "🗜️",
    file:     "📎"
  };
  return icons[type.value] ?? "📎";
});
</script>
