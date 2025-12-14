const express = require('express');
const router = express.Router();
const noteController = require('../controllers/noteController');
const authMiddleware = require('../middle/auth');

router.use(authMiddleware); // 所有笔记接口需要登录

router.get('/types', noteController.getTypes);
router.get('/', noteController.getNotes);
router.post('/', noteController.createNote);
router.get('/:id', noteController.getNoteById);
router.put('/:id', noteController.updateNote);
router.delete('/:id', noteController.deleteNote);
router.patch('/:id/favorite', noteController.toggleFavorite);

module.exports = router;
