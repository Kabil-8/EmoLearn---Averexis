const express = require('express');
const router = express.Router();
const { getAllUsers, toggleUserActive, getAnalytics, getLiveEmotions } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All admin routes require authentication + admin role
router.use(protect, authorize('admin'));

router.get('/users', getAllUsers);
router.patch('/users/:id/toggle-active', toggleUserActive);
router.get('/analytics', getAnalytics);
router.get('/live-emotions', getLiveEmotions);

module.exports = router;
