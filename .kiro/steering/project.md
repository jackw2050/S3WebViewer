---
inclusion: always
---

# S3 Web Viewer — Project Steering

## Project Summary

S3 Web Viewer is a **read-only** Vue 3 SPA that connects directly to an Amazon S3 bucket. It lets users browse folder hierarchies, view files of all common types in-browser, and download files. There is no backend — all communication is directly with the S3 REST API. The app is hosted on S3 static website hosting.

## Tech Stack

- **Framework**: Vue 3 with Composition API (`<script setup>` syntax)
- **Build tool**: Vite
- **S3 client**: AWS SDK for JavaScript v3 (`@aws-sdk/client-s3`)
- **Styling**: Plain CSS with CSS custom properties — no CSS framework
- **Syntax highlighting**: highlight.js
- **No TypeScript** — plain JavaScript throughout

## Project Structure

```
S3WebViewer/
├── public/
│   ├── config.js          # Runtime config (bucket name, region) — NOT committed
│   └── config.example.js  # Example config committed to repo
├── src/
│   ├── App.vue            # Root component, layout
│   ├── main.js            # Vue app entry point
│   ├── components/
│   │   ├── FileBrowser.vue    # Folder listing, breadcrumbs, filter
│   │   ├── FileViewer.vue     # Modal viewer for all file types
│   │   ├── FileIcon.vue       # File type icon component
│   │   └── Breadcrumb.vue     # Breadcrumb navigation
│   └── assets/
│       └── main.css       # Global styles and CSS variables
├── docs/
│   ├── REQUIREMENTS.md    # Full requirements document
│   └── AWS_SETUP.md       # Step-by-step AWS configuration guide
├── .kiro/
│   ├── steering/          # These steering files
│   └── hooks/             # Automation hooks
├── index.html
├── vite.config.js
├── package.json
└── .gitignore
```

## Coding Standards

### Vue Components
- Always use `<script setup>` Composition API syntax
- One component per file
- Component names are PascalCase
- Props are defined with `defineProps()`, emits with `defineEmits()`
- Use `ref()` and `computed()` for reactive state
- Keep components focused — extract sub-components when a component exceeds ~150 lines

### JavaScript
- ES2020+ syntax (optional chaining `?.`, nullish coalescing `??`, async/await)
- No `var` — use `const` by default, `let` when reassignment is needed
- Arrow functions for callbacks
- Descriptive variable names — avoid single-letter names except loop counters
- Always handle async errors with try/catch

### CSS
- CSS custom properties defined in `:root` in `main.css`
- BEM-inspired class naming: `.file-browser__item--folder`
- No inline styles except for dynamic values
- Mobile-first responsive design using `min-width` media queries

### S3 / AWS
- Never hardcode bucket names, regions, or credentials in source files
- All S3 config comes from `window.S3_CONFIG` (loaded from `public/config.js`)
- Use `@aws-sdk/client-s3` with `AnonymousCredentials` — no IAM keys in the app
- Always handle S3 API errors gracefully with user-facing messages

### File Naming
- Vue components: `PascalCase.vue`
- JS utilities: `camelCase.js`
- CSS: `kebab-case.css`

## Key Behaviors

- **Read-only**: The app never calls PutObject, DeleteObject, or any write API
- **No auth**: The app uses anonymous credentials; access is controlled by the S3 bucket policy
- **Pagination**: Always handle S3 `ContinuationToken` — never assume all objects fit in one response
- **Config at runtime**: `public/config.js` is loaded via a `<script>` tag in `index.html`, not imported, so it can be swapped without rebuilding

## What NOT to Do

- Do not add authentication or login flows (out of scope for v1)
- Do not add upload, delete, or rename functionality (out of scope for v1)
- Do not use a CSS framework (Tailwind, Bootstrap, etc.)
- Do not use TypeScript
- Do not commit `public/config.js` — it is in `.gitignore`
- Do not use `Options API` style Vue components
