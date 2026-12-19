# Daily Planner

A clean, offline-capable daily planner PWA: Important tasks, To-do list, Timetable (00:00-23:00) and Memo for each date, with backup/restore.

## Deploy to Cloudflare Pages

1. Push this repository to GitHub or GitLab.
2. In Cloudflare, go to Workers & Pages -> Create -> Pages -> Connect to Git, and pick the repo.
3. Build settings:
   - Framework preset: Vite (or None)
   - Build command: `npm run build`
   - Output directory: `dist`
4. Save and deploy. The manifest, service worker and icons are served from `dist/` automatically.

You can also run `npm run build` locally and drag the `dist` folder onto Cloudflare Pages' direct upload.

## Development

- `npm install`
- `npm run dev`

## Features

- Works offline after first visit (service worker + manifest, installable on Android via Chrome's "Install app").
- All data is stored locally on the device; no account or internet needed.
- Backup (download JSON) and Restore (import JSON) in the header.
