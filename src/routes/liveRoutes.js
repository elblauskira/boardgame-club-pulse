const express = require('express');
const liveController = require('../controllers/liveController');

const router = express.Router();

router.get('/pulse', liveController.getPulse);

module.exports = router;
