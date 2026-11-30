const express = require('express');
const router = express.Router();
const { trackInstall } = require('../controllers/install.controller');

// @route   POST /api/v1/install
router.post('/', trackInstall);

module.exports = router;
