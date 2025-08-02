const express = require('express');
const router = express.Router();
const poolController = require('../controllers/poolController');
const { getPoolExpiry } = poolController;

// Route to get pool expiry based on matched pool info
router.post('/pool-expiry', getPoolExpiry);

// Route to get the most suitable pool for the user
router.post('/get-pool', poolController.getPool);

module.exports = router;