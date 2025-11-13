// panel/upload.js - instructions: include this middleware in your server to accept file uploads using multer.
// Example usage in index.js:
// const multer = require('multer');
// const upload = multer({ dest: 'uploads/' });
// app.post('/panel/upload', upload.single('file'), require('./panel/uploadHandler'));
module.exports = function(req,res){ if(!req.file) return res.status(400).send('no file'); res.send('uploaded: '+req.file.filename); };
