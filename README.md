# My AI Video Studio

Mobile-first React + Express video studio with Tamil/English prompts.

## Current behavior

- `VIDEO_PROVIDER=demo` is the default and uses clearly labeled sample clips.
- `VIDEO_PROVIDER=gemini` selects the server-side Gemini Omni video adapter.
- The API key is read only by the Node.js server (`GEMINI_API_KEY`). Never expose it in frontend code or a `VITE_*` variable.
- Gemini Omni model availability, allowed duration/resolution, API pricing and account eligibility can change. Verify the current official Gemini API documentation and billing controls before enabling paid generation.
- The current UI's square (1:1) option is not supported by the live adapter; choose 16:9 or 9:16 for live generation.

## Local run

Requires Node.js 22.12+ (Node 22 LTS recommended).

```bash
npm install
cp .env.example .env
npm run dev
```

Open the local address printed by the server (normally http://localhost:3000).

## Enable real AI generation

Only the account owner/admin should configure a Gemini API key and billing/usage limits. Keep the key in the server environment, never in React or public files.

Set these server environment values after checking the current provider terms and cost:
- `VIDEO_PROVIDER=gemini`
- `GEMINI_API_KEY=<server-side secret>`
- `GEMINI_VIDEO_MODEL=gemini-omni-1.2-flash`
- `GEMINI_VIDEO_RESOLUTION=720p`

The adapter calls the Gemini Interactions API at `v1beta` and expects a video output. If Google changes the API contract or the account lacks video-generation access, the job will show a clear failure instead of silently returning a demo clip.

## Android install

1. Deploy the site over HTTPS.
2. Open its URL in Chrome on Android.
3. Open Chrome's menu and choose **Install app** or **Add to Home screen** (wording varies).
4. Launch it from the home screen.

The PWA caches the app shell for quicker repeat visits. Video generation and history APIs still require an internet connection.

## Deployment

`render.yaml` provides a starting Render web-service configuration and a persistent disk for generated files. Connect this project to a Git repository owned/managed by the account owner, then create the Render service from that repository. Add the server secrets only in the host's private environment-variable settings.

The server currently stores job metadata in memory. A restart clears server-side job history; the browser keeps its own local history. For a multi-user production service, add a database and user authentication before public launch.

## Tests

```bash
npm run lint
npm run build
```

Run both commands after installing dependencies. Do not claim production readiness until they pass and a real generation has been tested on the intended provider account.
