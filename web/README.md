# web — Chart Pulse (מה ישראל שומע באמת)

Vite + React page. Deployed as the Vercel static output (`web/dist`).

- Local / preview until Gate 1: **synthetic fixtures** (`../fixtures/`).
- With `DATABASE_URL` and `FIXTURES_ONLY` unset: page hydrates from `/api/charts/bundle` (Postgres).

Hebrew wordmark on the page stays **מה ישראל שומע באמת**.

```bash
npm install
npm run dev
# → http://127.0.0.1:5173
```

Optional: `VITE_FIXTURES_ONLY=1` forces fixtures even when the API is available.
