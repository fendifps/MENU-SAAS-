// backend/routes/categories.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/categoriesController');
const { authMiddleware, requireAdmin } = require('../middlewares/auth');

// Public (for menu display)
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);

// Protected (admin only)
router.post('/', authMiddleware, requireAdmin, ctrl.create);
router.put('/:id', authMiddleware, requireAdmin, ctrl.update);
router.delete('/:id', authMiddleware, requireAdmin, ctrl.remove);

module.exports = router;
