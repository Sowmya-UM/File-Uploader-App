# File Uploader App

A React + Vite (SSR) playground that simulates high-volume, parallel file uploads. Each file is streamed independently with chunked progress, cancel/retry controls, and toast-based success or failure messaging. Styling now leans on Tailwind CSS for utility-first layouts layered over a custom theme.

## Features

- **Unlimited multi-select and drag & drop** input with instant queuing.
- **Parallel upload simulation** using chunked timers, jitter, and random failure scenarios.
- **Per-file progress tracking** with labeled statuses, chunk counters, and inline error copies.
- **Toast notifications** (powered by `react-hot-toast`) for both success and failure cases.
- **Queue management utilities** including cancel active uploads, retry, remove, and clear-finished actions.
- **Responsive glassmorphic UI** built with Tailwind utilities, tailored for desktop and touch with keyboard-accessible controls.

## Getting Started

```bash
npm install
npm run dev
```

- Visit `http://localhost:5173` to access the Express + Vite middleware server.
- Use `npm run build` to produce client + server bundles (`dist/client`, `dist/server`).
- Use `npm run preview` to serve the production build through the same Express entry point.

## Project Structure

- `src/components/FileUploader.tsx` — drag/drop surface, stats, and upload list rendering with Tailwind classes.
- `src/hooks/useUploadManager.ts` — state machine that orchestrates uploads, cancellation, retries, and toast messaging.
- `src/lib/simulateUpload.ts` — chunked upload simulator with jitter and failure injection.
- `server.js` — Express host that wires SSR streaming in development and production modes.
- `tailwind.config.js` — theme tokens (colors, shadows, gradients) consumed by the uploader UI.

## Customization Notes

- Tune chunk behavior or failure probability through `simulateChunkedUpload`.
- Styling lives in Tailwind utility classes plus the base directives inside `src/index.css`.
- Toast styling is centralized in `App.tsx` within the `<Toaster />` configuration.

## Next Steps

1. Persist upload history (e.g., IndexedDB) so a refresh retains state.
2. Wire real API endpoints or cloud storage SDKs instead of the simulator.
3. Add unit tests around the upload manager to validate state transitions.
