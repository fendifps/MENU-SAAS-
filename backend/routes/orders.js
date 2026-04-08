// backend/routes/orders.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/ordersController');
const { authMiddleware, requireAdmin } = require('../middlewares/auth');

// Public - customers can create orders from tablets
router.post('/', ctrl.create);

// Kitchen / Admin
router.get('/dashboard', authMiddleware, ctrl.getDashboard);
router.get('/', authMiddleware, ctrl.getAll);
router.get('/:id', authMiddleware, ctrl.getById);
router.patch('/:id/status', authMiddleware, ctrl.updateStatus);

module.exports = router;
