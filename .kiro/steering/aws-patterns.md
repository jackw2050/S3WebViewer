---
inclusion: fileMatch
fileMatchPattern: "**/*.vue,**/*.js"
---

# AWS S3 Patterns — S3 Web Viewer

## S3 Client Initialization

Always initialize the S3 client using `window.S3_CONFIG` and anonymous credentials:

```js
import { S3Client } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  region: window.S3_CONFIG.region,
  credentials: {
    accessKeyId: "ANONYMOUS",
    secretAccessKey: "ANONYMOUS"
  },
  // Required for browser — use path-style or virtual-hosted depending on bucket
  forcePathStyle: false
});
```

## Listing Objects (with pagination)

Always handle pagination using `ContinuationToken`:

```js
import { ListObjectsV2Command } from "@aws-sdk/client-s3";

async function listObjects(prefix = "") {
  const results = { folders: [], files: [] };
  let continuationToken = undefined;

  do {
    const response = await s3.send(new ListObjectsV2Command({
      Bucket: window.S3_CONFIG.bucketName,
      Prefix: prefix,
      Delimiter: "/",
      ContinuationToken: continuationToken
    }));

    (response.CommonPrefixes || []).forEach(p => results.folders.push(p.Prefix));
    (response.Contents || []).forEach(obj => {
      if (obj.Key !== prefix) results.files.push(obj); // exclude the folder itself
    });

    continuationToken = response.IsTruncated ? response.NextContinuationToken : undefined;
  } while (continuationToken);

  return results;
}
```

## Building Object URLs

For public buckets, construct the URL directly:

```js
function getObjectUrl(key) {
  const { bucketName, region } = window.S3_CONFIG;
  return `https://${bucketName}.s3.${region}.amazonaws.com/${encodeURIComponent(key).replace(/%2F/g, "/")}`;
}
```

## Error Handling

Always wrap S3 calls in try/catch and surface errors to the user:

```js
try {
  const data = await s3.send(command);
} catch (err) {
  if (err.name === "NoSuchBucket") {
    errorMessage.value = `Bucket "${window.S3_CONFIG.bucketName}" not found. Check config.js.`;
  } else if (err.name === "AccessDenied") {
    errorMessage.value = "Access denied. Check the bucket policy and CORS configuration.";
  } else {
    errorMessage.value = `S3 error: ${err.message}`;
  }
}
```

## File Type Detection

Detect file type by extension for the viewer:

```js
const IMAGE_EXTS = ["jpg","jpeg","png","gif","svg","webp","bmp","ico"];
const VIDEO_EXTS = ["mp4","webm","ogg","mov"];
const AUDIO_EXTS = ["mp3","wav","ogg","flac","aac"];
const PDF_EXTS   = ["pdf"];
const TEXT_EXTS  = ["txt","md","json","xml","yaml","yml","csv","log",
                    "js","ts","py","html","css","sh","sql","ini","cfg","toml"];

function getFileType(key) {
  const ext = key.split(".").pop().toLowerCase();
  if (IMAGE_EXTS.includes(ext)) return "image";
  if (VIDEO_EXTS.includes(ext)) return "video";
  if (AUDIO_EXTS.includes(ext)) return "audio";
  if (PDF_EXTS.includes(ext))   return "pdf";
  if (TEXT_EXTS.includes(ext))  return "text";
  return "unknown";
}
```
