require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const providerFactory = require('./provider/factory');
const { scheduleFollowUp, loadFollowups, saveFollowups } = require('./scheduler/followups');
const followupWorker = require('./scheduler/worker');

const app = express();
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;
const ADMIN_DIR = path.join(__dirname, 'admin');
const VIDEOS_FILE = path.join(ADMIN_DIR, 'videos.json');
const FOLLOWUPS_FILE = path.join(ADMIN_DIR, 'followups.json');

// serve admin static (panel)
app.use('/panel', express.static(path.join(__dirname, 'panel')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

function loadVideos() {
  try { return JSON.parse(fs.readFileSync(VIDEOS_FILE)); } catch (e) { return { videos: [] }; }
}

app.post('/webhook/messages', async (req, res) => {
  console.log('INCOMING WEBHOOK:', JSON.stringify(req.body, null, 2));
  const provider = providerFactory.create();
  const from = req.body?.contacts?.[0]?.wa_id || req.body?.messages?.[0]?.from || 'unknown';
  const messageText = req.body?.messages?.[0]?.text?.body || '';
  try {
    await provider.sendText(from, process.env.WELCOME_MESSAGE || 'Olá! Bem-vindo.');
    const videos = loadVideos().videos || [];
    if (videos.length > 0) {
      await provider.sendVideo(from, videos[0].url, videos[0].caption || '');
    }
    // send menu as list
    const menu = { title: 'Escolha uma opção', body: 'Como posso ajudar?', sections: [{ title: 'Opções', rows: [{ id:'ver_filhotes', title:'Ver filhotes' },{id:'agendar_visita',title:'Agendar visita'},{id:'falar_atendente',title:'Falar com atendente'}]}] };
    await provider.sendList(from, menu);
    // schedule followups
    const followups = require('./scheduler/followups').loadFollowups();
    const id24 = scheduleFollowUp(followups, saveFollowups, from, 24);
    const id48 = scheduleFollowUp(followups, saveFollowups, from, 48);
    saveFollowups(followups);
    console.log('Scheduled followups', id24, id48);
    res.json({ status: 'ok' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'send_failed' });
  }
});

// Admin API endpoints for panel use
app.get('/admin/videos', (req, res) => {
  res.json(loadVideos());
});

app.post('/admin/videos', (req, res) => {
  // expects { videos: [{id, url, caption, tags}] }
  const body = req.body;
  if (!body || !Array.isArray(body.videos)) return res.status(400).json({ error: 'invalid' });
  fs.writeFileSync(VIDEOS_FILE, JSON.stringify(body, null, 2));
  res.json({ status: 'ok' });
});

// followups admin
app.get('/admin/followups', (req, res) => {
  const list = require('./scheduler/followups').loadFollowups();
  res.json(list);
});

app.post('/admin/followups/cancel', (req, res) => {
  const { id } = req.body || {};
  const followups = require('./scheduler/followups').loadFollowups();
  const idx = followups.findIndex(f=>f.id===id);
  if (idx === -1) return res.status(404).json({ error: 'not_found' });
  followups.splice(idx,1);
  require('./scheduler/followups').saveFollowups(followups);
  res.json({ status: 'cancelled' });
});

// start worker and server
followupWorker.start();
app.get('/health', (req,res)=>res.send('OK'));
app.listen(PORT, ()=> console.log('Listening', PORT));
