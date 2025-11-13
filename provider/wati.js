// Example WATI-compatible wrapper (adjust according to your WATI API docs)
const axios = require('axios');
const API_URL = process.env.PROVIDER_API_URL;
const TOKEN = process.env.PROVIDER_TOKEN;
async function sendRequest(payload){ return axios.post(API_URL, payload, { headers: { Authorization:`Bearer ${TOKEN}`, 'Content-Type':'application/json' } }).then(r=>r.data); }
async function sendText(to, text){ return sendRequest({ phone: to, message: text }); }
async function sendVideo(to, url, caption){ return sendRequest({ phone: to, message: caption||'', media_url: url, media_type:'video' }); }
async function sendList(to, menu){ // WATI may not support list exactly; fallback to text with options
  const body = menu.body + "\n" + menu.sections.map(s=>s.rows.map(r=>`- ${r.title}`).join('\n')).join('\n');
  return sendText(to, body);
}
module.exports = { sendText, sendVideo, sendList };
