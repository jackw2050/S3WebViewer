# AWS Setup Guide — S3 Web Viewer

This guide walks through every AWS configuration step required to run S3 Web Viewer.

---

## Prerequisites

- An AWS account
- AWS Management Console access (or AWS CLI v2 installed)
- The AWS CLI configured with credentials that have S3 permissions

---

## Step 1 — Create the Content S3 Bucket

This bucket holds the files you want to browse. It is separate from the hosting bucket.

### Via AWS Console

1. Go to **S3** → **Create bucket**
2. **Bucket name**: choose a globally unique name, e.g. `my-files-bucket-2026`
3. **AWS Region**: choose the region closest to your users (e.g. `us-east-1`)
4. **Object Ownership**: select **ACLs disabled (recommended)**
5. **Block Public Access**: **uncheck** "Block all public access"
   - Confirm the warning checkbox
6. Leave all other settings as default
7. Click **Create bucket**

### Via AWS CLI

```bash
aws s3api create-bucket \
  --bucket my-files-bucket-2026 \
  --region us-east-1
```

> For regions other than us-east-1, add:
> `--create-bucket-configuration LocationConstraint=<region>`

---

## Step 2 — Disable Block Public Access

If you created the bucket via CLI, disable block public access:

```bash
aws s3api put-public-access-block \
  --bucket my-files-bucket-2026 \
  --public-access-block-configuration \
    "BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false"
```

---

## Step 3 — Apply a Public Read Bucket Policy

This allows anyone to read (GET) objects from the bucket, which is required for the viewer to fetch file contents without credentials.

### Via AWS Console

1. Go to your bucket → **Permissions** tab → **Bucket policy** → **Edit**
2. Paste the following policy (replace `my-files-bucket-2026` with your bucket name):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::my-files-bucket-2026/*"
    },
    {
      "Sid": "PublicListBucket",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::my-files-bucket-2026"
    }
  ]
}
```

3. Click **Save changes**

### Via AWS CLI

Save the policy to a file `bucket-policy.json` then apply it:

```bash
aws s3api put-bucket-policy \
  --bucket my-files-bucket-2026 \
  --policy file://bucket-policy.json
```

> **Security note**: This policy makes all objects in the bucket publicly readable. Only use this for files you intend to share publicly. Do not store sensitive data in this bucket.

---

## Step 4 — Configure CORS

CORS (Cross-Origin Resource Sharing) allows the Vue.js app running in the browser to call the S3 API from a different origin (your hosting domain).

### Via AWS Console

1. Go to your bucket → **Permissions** tab → **Cross-origin resource sharing (CORS)** → **Edit**
2. Paste the following:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": ["ETag", "Content-Length", "Content-Type", "Last-Modified"],
    "MaxAgeSeconds": 3000
  }
]
```

3. Click **Save changes**

> **Production tip**: Replace `"AllowedOrigins": ["*"]` with your specific hosting domain, e.g. `["http://my-viewer-bucket.s3-website-us-east-1.amazonaws.com"]` or your CloudFront domain.

### Via AWS CLI

Save the CORS config to `cors.json` then apply:

```bash
aws s3api put-bucket-cors \
  --bucket my-files-bucket-2026 \
  --cors-configuration file://cors.json
```

---

## Step 5 — Create the Hosting S3 Bucket

This bucket hosts the Vue.js application itself. It can be the same bucket as the content bucket, but keeping them separate is recommended.

1. Create a second bucket, e.g. `s3-web-viewer-app`
2. Disable Block Public Access (same as Step 2)
3. Apply this bucket policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::s3-web-viewer-app/*"
    }
  ]
}
```

---

## Step 6 — Enable Static Website Hosting on the App Bucket

### Via AWS Console

1. Go to `s3-web-viewer-app` → **Properties** tab
2. Scroll to **Static website hosting** → **Edit**
3. Select **Enable**
4. **Index document**: `index.html`
5. **Error document**: `index.html` (required for Vue Router history mode)
6. Click **Save changes**
7. Note the **Bucket website endpoint** URL shown — this is your app URL

### Via AWS CLI

```bash
aws s3 website s3://s3-web-viewer-app/ \
  --index-document index.html \
  --error-document index.html
```

---

## Step 7 — Configure the App (config.js)

Edit `public/config.js` in the project:

```js
window.S3_CONFIG = {
  bucketName: "my-files-bucket-2026",   // your content bucket name
  region: "us-east-1"                    // your bucket's region
};
```

---

## Step 8 — Build and Deploy the App

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Deploy to the hosting bucket
aws s3 sync dist/ s3://s3-web-viewer-app/ --delete
```

Your app will be available at the static website endpoint from Step 6.

---

## Step 9 — Upload Content to the Content Bucket

Upload files you want to browse:

```bash
# Upload a single file
aws s3 cp myfile.pdf s3://my-files-bucket-2026/

# Upload a folder recursively
aws s3 sync ./my-local-folder s3://my-files-bucket-2026/my-folder/
```

---

## Optional: Step 10 — Add CloudFront (Recommended for Production)

CloudFront provides HTTPS, a CDN edge network, and better performance.

1. Go to **CloudFront** → **Create distribution**
2. **Origin domain**: select your app bucket's static website endpoint (not the REST endpoint)
3. **Viewer protocol policy**: Redirect HTTP to HTTPS
4. **Default root object**: `index.html`
5. **Price class**: Use only North America and Europe (or All edge locations)
6. Click **Create distribution**
7. Wait ~10 minutes for deployment
8. Update the CORS `AllowedOrigins` on your content bucket to use the CloudFront domain

---

## IAM Permissions (for deployment only)

The AWS credentials used to deploy the app need these permissions. Create a dedicated IAM user or role for CI/CD:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::s3-web-viewer-app",
        "arn:aws:s3:::s3-web-viewer-app/*"
      ]
    }
  ]
}
```

> Never put IAM credentials in the application code or commit them to git.

---

## Troubleshooting

| Problem | Likely Cause | Fix |
|---------|-------------|-----|
| `Access Denied` on ListBucket | Missing `s3:ListBucket` policy | Add ListBucket statement to bucket policy |
| `CORS error` in browser console | CORS not configured or wrong origin | Check CORS config, ensure AllowedOrigins matches your app URL |
| Files not loading | Block Public Access still enabled | Re-check Step 2 |
| App shows blank page | index.html not set as error document | Re-check Step 6 |
| `NoSuchBucket` error | Wrong bucket name in config.js | Verify bucket name and region in `public/config.js` |
