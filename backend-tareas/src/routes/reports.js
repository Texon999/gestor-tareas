const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth');
const { getTasksByUser } = require('../controllers/reportController');

router.use(verifyToken);
router.get('/tasks-by-user', getTasksByUser);

module.exports = router;
