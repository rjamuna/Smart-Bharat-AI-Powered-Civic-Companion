const express = require('express');
const router = express.Router();
const { getSchemes, getSchemeById, createScheme, updateScheme, deleteScheme } = require('../controllers/schemeController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', getSchemes);
router.get('/:id', getSchemeById);
router.post('/', protect, adminOnly, createScheme);
router.put('/:id', protect, adminOnly, updateScheme);
router.delete('/:id', protect, adminOnly, deleteScheme);

module.exports = router;
