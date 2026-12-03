const express = require('express');
const registrationController = require('../controllers/registrationController');

const router = express.Router();

router.get('/', registrationController.getRegistrations);
router.post('/', registrationController.postRegistration);

module.exports = router;
