const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const FILE = path.join(__dirname, '..', 'admin', 'followups.json');
function loadFollowups(){ try{ return JSON.parse(fs.readFileSync(FILE)); }catch(e){return [];} }
function saveFollowups(list){ fs.writeFileSync(FILE, JSON.stringify(list,null,2)); }
function scheduleFollowUp(list, persistFn, to, delayHours){ const id = uuidv4(); const sendAt = Date.now() + delayHours*3600*1000; const entry = { id, to, sendAt, delayHours }; list.push(entry); persistFn(list); return id; }
module.exports = { loadFollowups, saveFollowups, scheduleFollowUp };
