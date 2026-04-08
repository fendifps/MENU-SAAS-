// backend/routes/menuItems.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/menuItemsController');
const { authMiddleware, requireAdmin } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

// Public
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);

// Protected
router.post('/', authMiddleware, requireAdmin, upload.single('image'), ctrl.create);
router.put('/:id', authMiddleware, requireAdmin, upload.single('image'), ctrl.update);
router.delete('/:id', authMiddleware, requireAdmin, ctrl.remove);

module.exports = router;
