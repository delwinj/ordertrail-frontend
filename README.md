# ordertrail-frontend

Web page for OrderTrail: React, TypeScript and Vite, served by unprivileged NGINX on port 8080.

To run the whole app, see `local/README.md` in `ordertrail-infra`.

The page calls `/api` on its own address, so it needs no configuration. The load
balancer must send `/api` to the backend; NGINX here returns 404 for it.
`/healthz` is for probes.

## Develop

Start the app with Docker Compose, then run Vite. It reloads on save and uses the
API from Compose:

```bash
npm ci
npm run dev
```

## Build

```bash
docker build --platform linux/amd64 -t ordertrail-frontend .
```
