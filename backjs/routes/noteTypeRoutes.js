const express = require('express');
const router = express.Router();
const noteTypeController = require('../controllers/noteTypeController');
const authMiddleware = require('../middle/auth');

// 第一行：验证是否登录
router.use(authMiddleware);

// 第二行：验证是否管理员
router.use(authMiddleware.adminOnly);

// 新增笔记类型
router.post('/', noteTypeController.createType);

// 删除笔记类型
router.delete('/:id', noteTypeController.deleteType);

module.exports = router;
