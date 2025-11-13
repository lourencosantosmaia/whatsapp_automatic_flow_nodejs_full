const provider = require('../provider/factory').create();
const { loadFollowups, saveFollowups } = require('./followups');
const CHECK = 60*1000;
async function runOnce(){ const list = loadFollowups(); const now = Date.now(); const due = list.filter(i=>i.sendAt<=now); if(due.length===0) return; for(const item of due){ try{ await provider.sendText(item.to, 'Olá! Lembrete sobre os filhotes. Posso ajudar?'); }catch(e){console.error(e);} } const remaining = list.filter(i=>i.sendAt>now); saveFollowups(remaining); }
function start(){ console.log('Worker started'); setInterval(runOnce, CHECK); }
module.exports = { start };
