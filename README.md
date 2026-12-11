# Lunch invitation for Олечка

Mobile-first, editorial-style lunch invite. Express serves `public/` and exposes `POST /api/submit`.

```
npm install
npm start        # http://localhost:3000
```

## Submissions
Always appended to `DATA_DIR/submissions.jsonl` (default `./data`). Notifications are optional and configured by env vars, see `.env.example`: `WEBHOOK_URL` (+`WEBHOOK_SECRET`), `RESEND_API_KEY`, or `SMTP_*`, plus `NOTIFY_TO`. With none set, nothing is sent.

## Render
Web Service, build `npm install`, start `npm start`, health check `/healthz`. Free-tier disk is ephemeral, so rely on the webhook/email, not the JSON log, for delivery.
