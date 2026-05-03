const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { generateCSV, generatePDF } = require('../controllers/reportController');

router.use(protect);
router.get('/csv', generateCSV);
router.get('/pdf', generatePDF);

module.exports = router;
