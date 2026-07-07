const express = require('express');
const router = express.Router();
const { createComplaint, getComplaints, getComplaintById, updateComplaint, deleteComplaint, getStats } = require('../controllers/complaintController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);
router.get('/stats', getStats);
router.route('/').get(getComplaints).post(upload.array('images', 5), createComplaint);
router.route('/:id').get(getComplaintById).put(updateComplaint).delete(deleteComplaint);

module.exports = router;
