// provider/factory.js - selects provider implementation based on PROVIDER_TYPE env var
const type = (process.env.PROVIDER_TYPE || '360dialog').toLowerCase();
let impl;
if (type === 'wati') impl = require('./wati');
else if (type === 'takeblip') impl = require('./takeblip');
else impl = require('./360dialog');
module.exports = { create: ()=>impl };
