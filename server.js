const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'invites.json');

// Security headers (Network Security best practice)
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  next();
});

app.use(express.json({ limit: '50kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Simple in-memory rate limiter per IP for write endpoints
const rateMap = new Map();
function rateLimit(req, res, next) {
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxReq = 40;
  const entry = rateMap.get(ip) || { count: 0, start: now };
  if (now - entry.start > windowMs) {
    entry.count = 1;
    entry.start = now;
  } else {
    entry.count += 1;
  }
  rateMap.set(ip, entry);
  if (entry.count > maxReq) {
    return res.status(429).json({ error: 'Terlalu banyak permintaan, coba sebentar lagi ya.' });
  }
  next();
}

function loadInvites() {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveInvites(list) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to persist invites:', err.message);
  }
}

let invites = loadInvites();

function cleanText(val, maxLen = 120) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

// Health check endpoint for cloud orchestrator (Skalo / Kubernetes / PaaS)
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'janjikencan-web',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

// List recent date invitations
app.get('/api/invites', (req, res) => {
  const sorted = [...invites].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 50);
  res.json({ invites: sorted });
});

// Get single invitation by ID
app.get('/api/invites/:id', (req, res) => {
  const invite = invites.find((item) => item.id === req.params.id);
  if (!invite) {
    return res.status(404).json({ error: 'Undangan kencan tidak ditemukan.' });
  }
  res.json({ invite });
});

// Create new date invitation
app.post('/api/invites', rateLimit, (req, res) => {
  const body = req.body || {};
  const fromName = cleanText(body.fromName, 50);
  const toName = cleanText(body.toName, 50);
  const date = cleanText(body.date, 20);
  const time = cleanText(body.time, 20);
  const food = cleanText(body.food, 80);
  const location = cleanText(body.location, 100);
  const activity = cleanText(body.activity, 80);
  const dressCode = cleanText(body.dressCode, 60);
  const note = cleanText(body.note, 280);

  if (!fromName || !toName || !date || !time || !food) {
    return res.status(400).json({
      error: 'Nama kamu, nama doi, tanggal, jam, dan pilihan makan wajib diisi.'
    });
  }

  const invite = {
    id: crypto.randomBytes(4).toString('hex'),
    fromName,
    toName,
    date,
    time,
    food,
    location: location || 'Nanti kita pilih spot terbaik bareng',
    activity: activity || 'Ngobrol santai & jalan bareng',
    dressCode: dressCode || 'Bebas yang bikin nyaman',
    note: note || 'Aku udah nggak sabar ketemu kamu!',
    status: 'pending',
    replyNote: '',
    acceptedAt: null,
    createdAt: new Date().toISOString()
  };

  invites.unshift(invite);
  if (invites.length > 200) {
    invites = invites.slice(0, 200);
  }
  saveInvites(invites);

  res.status(201).json({ invite });
});

// Accept / RSVP invitation
app.post('/api/invites/:id/rsvp', rateLimit, (req, res) => {
  const invite = invites.find((item) => item.id === req.params.id);
  if (!invite) {
    return res.status(404).json({ error: 'Undangan kencan tidak ditemukan.' });
  }

  const replyNote = cleanText(req.body?.replyNote, 240);
  invite.status = 'accepted';
  invite.replyNote = replyNote;
  invite.acceptedAt = new Date().toISOString();
  saveInvites(invites);

  res.json({ invite });
});

// Delete invitation
app.delete('/api/invites/:id', rateLimit, (req, res) => {
  const idx = invites.findIndex((item) => item.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Undangan tidak ditemukan.' });
  }
  invites.splice(idx, 1);
  saveInvites(invites);
  res.json({ deleted: true });
});

// SPA fallback for /invite/:id routes
app.get('/invite/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`JanjiKencan server running at http://localhost:${PORT} (listening on ${HOST}:${PORT})`);
});

