const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const LOG_FILE = path.join(DATA_DIR, "submissions.jsonl");

const RESTAURANTS = {
  "fin-and-fino": "Fin & Fino",
  "roosters": "Rooster's Wood-Fired Kitchen",
  "coquette": "Coquette",
  "luce": "Luce Ristorante",
  "moa": "MOA Korean BBQ",
};
const TIMES = ["11:30 AM", "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM", "2:00 PM"];
const FIRST_DAY = "2026-12-14";
const LAST_DAY = "2027-01-15";

app.disable("x-powered-by");
app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public"), { extensions: ["html"] }));

app.get("/healthz", (_req, res) => res.json({ ok: true }));

// tiny in-memory rate limit: 20 submissions / hour / IP
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 3600e3);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 20;
}

function validate(b) {
  if (!b || typeof b !== "object") return "Bad request";
  if (!RESTAURANTS[b.restaurant]) return "Unknown restaurant";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date || "") || b.date < FIRST_DAY || b.date > LAST_DAY) return "Date out of range";
  if (!TIMES.includes(b.time)) return "Unknown time";
  for (const k of ["invite", "desk"]) {
    const v = Number(b[k]);
    if (!Number.isInteger(v) || v < 1 || v > 5) return k + " rating must be 1-5";
  }
  if (b.note != null && (typeof b.note !== "string" || b.note.length > 500)) return "Note too long";
  return null;
}

function prettyDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC",
  });
}

function buildMessage(s) {
  const subject = `Олечка said yes: ${s.restaurantName}, ${prettyDate(s.date)} at ${s.time}`;
  const text = [
    "Lunch is on. Here is her answer:",
    "",
    `Where:  ${s.restaurantName}`,
    `When:   ${prettyDate(s.date)} at ${s.time}`,
    `How ridiculous the invite was: ${s.invite}/5 (${s.inviteLabel || ""}`,
    `How ridiculous she was giggling at her desk: ${s.desk}/5 (${s.deskLabel || ""}`,
    `Note:   ${s.note || "(none)"}`,
    s.noDodges != null ? `The "No" button dodged her ${s.noDodges} times.` : "",
    s.finAgain ? "She was warned: REALLY? Fin again?!" : "",
    "",
    `Received ${s.receivedAt}`,
  ].join("\n");
  return { subject, text };
}

async function notify(s) {
  const to = process.env.NOTIFY_TO;
  const { subject, text } = buildMessage(s);
  const results = [];

  if (process.env.WEBHOOK_URL) {
    try {
      const headers = { "content-type": "application/json" };
      if (process.env.WEBHOOK_SECRET) headers["x-webhook-secret"] = process.env.WEBHOOK_SECRET;
      const r = await fetch(process.env.WEBHOOK_URL, {
        method: "POST", headers, body: JSON.stringify({ subject, text, to, submission: s }),
        signal: AbortSignal.timeout(10000),
      });
      results.push({ via: "webhook", ok: r.ok, status: r.status });
    } catch (e) { results.push({ via: "webhook", ok: false, error: String(e.message || e) }); }
  }

  if (process.env.RESEND_API_KEY && to) {
    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
        body: JSON.stringify({ from: process.env.RESEND_FROM || "Lunch Invite <onboarding@resend.dev>", to: [to], subject, text }),
        signal: AbortSignal.timeout(10000),
      });
      results.push({ via: "resend", ok: r.ok, status: r.status });
    } catch (e) { results.push({ via: "resend", ok: false, error: String(e.message || e) }); }
  }

  if (process.env.SMTP_HOST && to) {
    try {
      const nodemailer = require("nodemailer");
      const t = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      });
      await t.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to, subject, text });
      results.push({ via: "smtp", ok: true });
    } catch (e) { results.push({ via: "smtp", ok: false, error: String(e.message || e) }); }
  }
  return results;
}

app.post("/api/submit", async (req, res) => {
  if (limited(req.ip)) return res.status(429).json({ ok: false, error: "Too many submissions" });
  const err = validate(req.body);
  if (err) return res.status(400).json({ ok: false, error: err });

  const b = req.body;
  const submission = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    receivedAt: new Date().toISOString(),
    restaurant: b.restaurant,
    restaurantName: RESTAURANTS[b.restaurant],
    date: b.date,
    time: b.time,
    invite: Number(b.invite),
    inviteLabel: String(b.inviteLabel || "").slice(0, 80),
    desk: Number(b.desk),
    deskLabel: String(b.deskLabel || "").slice(0, 80),
    note: (b.note || "").trim().slice(0, 500),
    noDodges: Number.isInteger(b.noDodges) ? b.noDodges : null,
    finAgain: b.restaurant === "fin-and-fino",
  };

  // 1) always persist a backup
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.appendFileSync(LOG_FILE, JSON.stringify(submission) + "\n");
  } catch (e) { console.error("Could not write backup log:", e.message); }

  // 2) best-effort notification (never blocks her screen)
  let delivery = [];
  try { delivery = await notify(submission); } catch (e) { console.error(e); }
  console.log("submission", submission.id, JSON.stringify(delivery));

  res.json({ ok: true, id: submission.id });
});

app.listen(PORT, () => console.log(`Olechka lunch invite listening on :${PORT}`));
