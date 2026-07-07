const express = require('express');
const router = express.Router();
const { chat, recommendSchemes, getDocumentInfo, summarizeComplaint } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/chat', chat);
router.post('/recommend', recommendSchemes);
router.post('/documents', getDocumentInfo);
router.post('/summarize', summarizeComplaint);

module.exports = router;
