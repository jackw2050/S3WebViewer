# S3 Web Viewer

A read-only, browser-based file manager and viewer for Amazon S3 buckets. Built with Vue 3 and hosted as an S3 static website — no backend required.

![Vue 3](https://img.shields.io/badge/Vue-3-42b883?logo=vue.js)
![AWS S3](https://img.shields.io/badge/AWS-S3-FF9900?logo=amazon-aws)
![License](https://img.shields.io/badge/license-MIT-blue)

## Features

- 📁 Browse S3 bucket folder hierarchy
- 🖼️ View images, PDFs, text/code, video, and audio in-browser
- ⬇️ Download any file
- 🔍 Real-time filter within any folder
- 🔗 No backend — communicates directly with S3 API
- 🌐 Deployable as an S3 static website

## Quick Start

### 1. Clone and install

```bash
git clone https://github.com/jackw2050/S3WebViewer.git
cd S3WebViewer
npm install
```

### 2. Configure your bucket

```bash
cp public/config.example.js public/config.js
```

Edit `public/config.js`:

```js
window.S3_CONFIG = {
  bucketName: "your-bucket-name",
  region: "us-east-1"
};
```

### 3. Set up AWS

Follow the detailed guide in [docs/AWS_SETUP.md](docs/AWS_SETUP.md) to:
- Create and configure your S3 bucket
- Set up public read policy
- Configure CORS
- Enable static website hosting

### 4. Run locally

```bash
npm run dev
```

### 5. Build and deploy

```bash
npm run build
aws s3 sync dist/ s3://your-hosting-bucket/ --delete
```

## Project Structure

```
S3WebViewer/
├── public/
│   ├── config.js          # Your bucket config (not committed)
│   └── config.example.js  # Template — copy to config.js
├── src/
│   ├── App.vue
│   ├── main.js
│   └── components/
│       ├── FileBrowser.vue   # Main file listing
│       ├── FileViewer.vue    # In-browser file viewer
│       ├── FileIcon.vue      # File type icons
│       └── Breadcrumb.vue    # Navigation breadcrumbs
├── docs/
│   ├── REQUIREMENTS.md
│   └── AWS_SETUP.md
└── .kiro/
    ├── steering/             # Kiro AI coding guidelines
    └── hooks/                # Kiro automation hooks
```

## Supported File Types

| Type | Extensions |
|------|-----------|
| Images | jpg, jpeg, png, gif, svg, webp, bmp, ico |
| Video | mp4, webm, ogg, mov, avi, mkv |
| Audio | mp3, wav, flac, aac, m4a |
| PDF | pdf |
| Text/Code | txt, md, json, xml, yaml, yml, csv, log, js, ts, py, html, css, sh, sql, vue, jsx, tsx, toml, ini, cfg |

## Security Notes

- `public/config.js` is excluded from git via `.gitignore`
- The app uses anonymous credentials — access is controlled entirely by the S3 bucket policy
- For production, restrict CORS `AllowedOrigins` to your specific domain
- Consider adding CloudFront for HTTPS and CDN caching

## AWS Setup

See [docs/AWS_SETUP.md](docs/AWS_SETUP.md) for complete step-by-step instructions.

## License

MIT
