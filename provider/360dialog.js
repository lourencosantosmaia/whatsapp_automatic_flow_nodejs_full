const axios = require('axios');
const API_URL = process.env.PROVIDER_API_URL;
const TOKEN = process.env.PROVIDER_TOKEN;
async function sendRequest(payload){ return axios.post(API_URL, payload, { headers: { Authorization:`Bearer ${TOKEN}`, 'Content-Type':'application/json' } }).then(r=>r.data); }
async function sendText(to, text){ return sendRequest({ to, type:'text', text:{ body:text } }); }
async function sendVideo(to, url, caption){ return sendRequest({ to, type:'video', video:{ link:url, caption:caption||'' } }); }
async function sendList(to, menu){ return sendRequest({ to, type:'interactive', interactive:{ type:'list', header:{ type:'text', text: menu.title||'' }, body:{ text: menu.body||'' }, footer:{ text:'' }, action:{ button:'Ver opções', sections: menu.sections||[] } } }); }
module.exports = { sendText, sendVideo, sendList };
