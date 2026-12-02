/**
 * Baljagriti Youths — Node.js + Express Backend Server
 * Run:
 *   npm install
 *   npm start
 * Then open: http://localhost:3000
 */

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const SITE_DATA_FILE = path.join(DATA_DIR, 'site-data.json');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

// Ensure data directory and files exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(SITE_DATA_FILE)) {
  fs.writeFileSync(
    SITE_DATA_FILE,
    JSON.stringify({
      photos: {},
      fields: {
        'mentor-name-1': 'Devraj Dhunel',
        'mentor-name-2': 'Sunita Subedi'
      }
    }, null, 2),
    'utf8'
  );
}
if (!fs.existsSync(MESSAGES_FILE)) {
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify([], null, 2), 'utf8');
}

// Support large base64 photo payloads
app.use(express.json({ limit: '50mb' }));
app.use(express.static(__dirname));

// GET saved site data (photos, mentor names, team member names)
app.get('/api/site-data', (req, res) => {
  try {
    const raw = fs.readFileSync(SITE_DATA_FILE, 'utf8');
    res.json(JSON.parse(raw));
  } catch (err) {
    res.status(500).json({ error: 'Failed to load site data' });
  }
});

// POST updated site data (saves uploaded photos & edited names permanently)
app.post('/api/site-data', (req, res) => {
  try {
    const incoming = req.body || {};
    const current = JSON.parse(fs.readFileSync(SITE_DATA_FILE, 'utf8'));
    const updated = {
      photos: { ...(current.photos || {}), ...(incoming.photos || {}) },
      fields: { ...(current.fields || {}), ...(incoming.fields || {}) },
      updatedAt: new Date().toISOString()
    };
    fs.writeFileSync(SITE_DATA_FILE, JSON.stringify(updated, null, 2), 'utf8');
    res.json({ status: 'ok', updatedAt: updated.updatedAt });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save site data' });
  }
});

// GET all visitor feedback messages
app.get('/api/contact', (req, res) => {
  try {
    const messages = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf8'));
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read messages' });
  }
});

// POST a new visitor feedback / inquiry message
app.post('/api/contact', (req, res) => {
  try {
    const { name, topic, message } = req.body || {};
    if (!name || !message) {
      return res.status(400).json({ error: 'Name and message are required' });
    }
    const messages = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf8'));
    const entry = {
      id: Date.now(),
      name,
      topic: topic || 'General Feedback',
      message,
      createdAt: new Date().toISOString()
    };
    messages.push(entry);
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf8');
    res.status(201).json({ status: 'ok', entry });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save message' });
  }
});

app.listen(PORT, () => {
  console.log(`Baljagriti Youths server running at http://localhost:${PORT}`);
});
