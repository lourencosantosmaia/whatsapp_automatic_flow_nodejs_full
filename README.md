WhatsApp Automatic Flow - Full Node.js project

Features:
- Provider factory: choose PROVIDER_TYPE env var (360dialog, wati, takeblip)
- Simple admin panel (static HTML) to add video URLs and upload files (requires multer wiring)
- Follow-up scheduler with JSON persistence (admin/followups.json)
- Example providers in provider/ (adjust payloads per provider)

To run:
1. npm install
2. copy .env.example to .env and fill tokens
3. npm start
4. (Optional) wire multer in index.js for uploads:
   const multer = require('multer'); const upload = multer({ dest: 'uploads/' });
   app.post('/panel/upload', upload.single('file'), require('./panel/uploadHandler'));

