# AirLine168 Runbook

This repository currently contains source code only. It is not deployed anywhere until someone pushes it to a Git remote and configures a hosting provider.

## Where the code lives in this environment

- Repository path: `/workspace/AirLine168`
- Web UI files: `public/index.html`, `public/styles.css`, `public/app.js`
- Local Node server: `src/server.js`
- Search API endpoint: `GET /api/search`
- Provider credentials example: `.env.example`

## Local-only runtime

The app runs locally with Node.js:

```bash
cd /workspace/AirLine168
cp .env.example .env
# Fill AMADEUS_CLIENT_ID and AMADEUS_CLIENT_SECRET in .env.
npm start
```

Then open:

```text
http://localhost:3000
```

If this command is run inside a remote container, `localhost:3000` belongs to that container. Your personal browser cannot open it unless your environment forwards port 3000 to your machine.

## Why it may not open for you

1. **The server is not running.** Run `npm start` first.
2. **The server is running inside a container.** You need port forwarding for port `3000`.
3. **No deployment exists yet.** GitHub does not automatically host this Node server.
4. **API credentials are missing.** The page can open without credentials, but searches will show a provider error until Amadeus credentials are set.

## Quick checks

In the same machine/container where the server runs:

```bash
curl -I http://localhost:3000/
curl 'http://localhost:3000/api/search?origin=TPE&destination=NRT&departureDate=2026-08-01'
```

The first command should return `HTTP/1.1 200 OK`. The second command should return JSON. If Amadeus credentials are missing, the JSON will include an `errors` array explaining that credentials are required.

## Deployment reality check

GitHub repository hosting and website hosting are separate things:

- Pushing code to GitHub only stores the source code.
- GitHub Pages is not suitable for this app as-is because the Amadeus secret must stay server-side.
- A Node-capable host such as Render, Railway, Fly.io, or a small VPS can run this app.
- Deployment needs environment variables for `AMADEUS_CLIENT_ID`, `AMADEUS_CLIENT_SECRET`, and optionally `AMADEUS_BASE_URL`.

## Recommended next step

For a public demo URL, deploy the current Node app to a server platform and set the Amadeus credentials in that platform's secret manager. After deployment, the app will have a public HTTPS URL instead of only `http://localhost:3000`.
