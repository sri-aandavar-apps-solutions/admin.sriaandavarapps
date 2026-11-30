const express = require('express');
const router = express.Router();
const {
  getApps,
  getApp,
  createApp,
  updateApp,
  deleteApp
} = require('../controllers/app.controller');

router.route('/')
  .get(getApps)
  .post(createApp);

router.route('/:id')
  .get(getApp)
  .put(updateApp)
  .delete(deleteApp);

module.exports = router;
