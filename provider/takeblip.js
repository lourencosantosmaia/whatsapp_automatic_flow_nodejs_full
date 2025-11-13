// Example Take Blip wrapper (adjust to your Chai or Take Blip API)
const axios = require('axios');
const API_URL = process.env.PROVIDER_API_URL;
const TOKEN = process.env.PROVIDER_TOKEN;
async function sendRequest(payload){ return axios.post(API_URL, payload, { headers: { Authorization:`Bearer ${TOKEN}`, 'Content-Type':'application/json' } }).then(r=>r.data); }
async function sendText(to, text){ return sendRequest({ to, content: { type: 'text', text } }); }
async function sendVideo(to, url, caption){ return sendRequest({ to, content: { type:'video', mediaUrl: url, caption } }); }
async function sendList(to, menu){ // simple text-based fallback
  const body = `${menu.title}\n${menu.body}\n` + menu.sections.map(s=>s.rows.map(r=>`- ${r.title}`).join('\n')).join('\n');
  return sendText(to, body);
}
module.exports = { sendText, sendVideo, sendList };
