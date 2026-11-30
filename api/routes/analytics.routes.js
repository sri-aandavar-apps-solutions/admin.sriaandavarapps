const express = require('express');
const router = express.Router();
const { getOverview, getDaily, getSources, getInstallReports } = require('../controllers/analytics.controller');

router.get('/overview', getOverview);
router.get('/daily', getDaily);
router.get('/sources', getSources);
router.get('/reports', getInstallReports);

module.exports = router;
