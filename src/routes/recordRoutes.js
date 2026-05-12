const express = require('express');
const router = express.Router();
const recordController = require('../controllers/recordController');
const authMiddleware = require('../middleware/authMiddleware');

// Public Routes
router.get('/', recordController.getAllBooks);

// Admin Routes (Protected)
router.get('/admin', authMiddleware, recordController.getAdminDashboard);
router.get('/admin/add', authMiddleware, recordController.getAddBook);
router.post('/admin/add', authMiddleware, recordController.postAddBook);
router.get('/admin/edit/:id', authMiddleware, recordController.getEditBook);
router.post('/admin/edit/:id', authMiddleware, recordController.postEditBook);
router.get('/admin/delete/:id', authMiddleware, recordController.deleteBook);

module.exports = router;
