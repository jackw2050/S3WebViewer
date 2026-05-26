# S3 Web Viewer — Requirements Document

## 1. Project Overview

S3 Web Viewer is a client-side single-page application (SPA) built with Vue.js that connects directly to an Amazon S3 bucket and provides a read-only file manager and in-browser file viewer. The application is itself hosted as an S3 static website.

**Version:** 1.0.0  
**Date:** May 2026  
**Owner:** jackw2050

---

## 2. Goals

- Provide a clean, intuitive browser-based interface for exploring S3 bucket contents
- Allow users to browse folder hierarchies (S3 key prefixes)
- Allow users to view files of all common types directly in the browser
- Allow users to download files
- Require no backend server — all communication is directly with the S3 API
- Be deployable as a static website on S3

---

## 3. Non-Goals (Out of Scope for v1.0)

- File upload
- File deletion or renaming
- User authentication or login
- Multi-bucket support
- Admin or write operations of any kind

---

## 4. Functional Requirements

### 4.1 Bucket Configuration

| ID | Requirement |
|----|-------------|
| FR-01 | The application SHALL read the target S3 bucket name and AWS region from a configuration file (`public/config.js`) loaded at runtime |
| FR-02 | The configuration file SHALL NOT be bundled into the build artifact so it can be updated without rebuilding |
| FR-03 | The application SHALL display the configured bucket name in the page header |

### 4.2 Folder Browsing

| ID | Requirement |
|----|-------------|
| FR-04 | The application SHALL list all objects and common prefixes (folders) at the current path using the S3 ListObjectsV2 API |
| FR-05 | Folders SHALL be displayed before files, both sorted alphabetically |
| FR-06 | The application SHALL support navigating into sub-folders by clicking them |
| FR-07 | The application SHALL display a breadcrumb navigation trail showing the current path |
| FR-08 | The application SHALL support navigating back up the folder hierarchy via breadcrumbs |
| FR-09 | The application SHALL handle S3 pagination (ContinuationToken) so buckets with more than 1,000 objects are fully listed |
| FR-10 | The application SHALL display file size and last-modified date for each object |

### 4.3 File Viewing

| ID | Requirement |
|----|-------------|
| FR-11 | Clicking a file SHALL open a viewer panel or modal |
| FR-12 | The viewer SHALL render **images** (jpg, jpeg, png, gif, svg, webp, bmp, ico) inline |
| FR-13 | The viewer SHALL render **PDF** files using the browser's native PDF renderer in an `<iframe>` |
| FR-14 | The viewer SHALL render **plain text and code files** (txt, md, json, xml, yaml, yml, csv, log, js, ts, py, html, css, sh, sql, ini, cfg, toml) with syntax-highlighted monospace display |
| FR-15 | The viewer SHALL render **video files** (mp4, webm, ogg, mov) using the HTML5 `<video>` element |
| FR-16 | The viewer SHALL render **audio files** (mp3, wav, ogg, flac, aac) using the HTML5 `<audio>` element |
| FR-17 | For **unsupported file types**, the viewer SHALL display a message and offer a download button |
| FR-18 | The viewer SHALL be dismissible (close button or pressing Escape) |
| FR-19 | File content SHALL be fetched via a presigned URL or direct S3 URL using the bucket's public read policy |

### 4.4 File Download

| ID | Requirement |
|----|-------------|
| FR-20 | Each file in the listing SHALL have a download button/icon |
| FR-21 | The viewer panel SHALL also include a download button |
| FR-22 | Downloads SHALL use the `Content-Disposition: attachment` approach via a presigned URL or anchor with `download` attribute |

### 4.5 Search and Filter

| ID | Requirement |
|----|-------------|
| FR-23 | The application SHALL provide a text filter input that filters the current folder listing by filename in real time |
| FR-24 | The filter SHALL be case-insensitive |
| FR-25 | The filter SHALL reset when navigating to a different folder |

### 4.6 UI / UX

| ID | Requirement |
|----|-------------|
| FR-26 | The application SHALL be responsive and usable on desktop and tablet screen sizes |
| FR-27 | The application SHALL display a loading indicator while fetching from S3 |
| FR-28 | The application SHALL display a user-friendly error message if the S3 request fails |
| FR-29 | File type icons SHALL visually distinguish folders, images, documents, video, audio, code, and generic files |
| FR-30 | The application SHALL display the total object count and total size for the current folder |

---

## 5. Non-Functional Requirements

| ID | Requirement |
|----|-------------|
| NFR-01 | The application SHALL make no server-side calls other than directly to the AWS S3 API |
| NFR-02 | The application SHALL load in under 3 seconds on a standard broadband connection |
| NFR-03 | The application SHALL function in the latest two versions of Chrome, Firefox, Edge, and Safari |
| NFR-04 | The application SHALL NOT store AWS credentials in source code or the built artifact |
| NFR-05 | All S3 access SHALL rely on the bucket's public read policy and CORS configuration |
| NFR-06 | The application SHALL be deployable by copying the `dist/` folder to an S3 bucket |

---

## 6. Technical Stack

| Concern | Choice |
|---------|--------|
| Framework | Vue 3 (Composition API) |
| Build tool | Vite |
| HTTP / S3 client | AWS SDK for JavaScript v3 (`@aws-sdk/client-s3`) |
| Styling | Plain CSS with CSS custom properties (no framework) |
| Syntax highlighting | highlight.js (loaded from CDN) |
| Hosting | S3 Static Website Hosting |

---

## 7. Configuration

The file `public/config.js` exposes a global `window.S3_CONFIG` object:

```js
window.S3_CONFIG = {
  bucketName: "your-bucket-name",
  region: "us-east-1",
  // Optional: custom endpoint for S3-compatible storage
  endpoint: null
};
```

This file is excluded from version control (`.gitignore`) so credentials and bucket names are not committed.

---

## 8. AWS Setup Requirements

See `docs/AWS_SETUP.md` for detailed step-by-step instructions covering:

- S3 bucket creation
- Public access settings
- Bucket policy for public read
- CORS configuration
- Static website hosting configuration
- (Optional) CloudFront distribution

---

## 9. Acceptance Criteria

- [ ] Application loads and lists objects from the configured S3 bucket
- [ ] Folder navigation works with breadcrumb trail
- [ ] All specified file types render correctly in the viewer
- [ ] Download works for all file types
- [ ] Filter input narrows the file list in real time
- [ ] No AWS credentials appear in source code or build output
- [ ] Application deploys successfully to S3 static hosting
- [ ] Application works in Chrome, Firefox, and Edge (latest)
