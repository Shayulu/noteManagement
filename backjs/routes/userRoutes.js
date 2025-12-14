const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middle/auth');

// 登录校验
router.use(authMiddleware);
// 仅管理员可操作
router.use(authMiddleware.adminOnly);

// 获取全部用户
router.get('/', userController.getUsers);

// 删除用户
router.delete('/:id', userController.deleteUser);

module.exports = router;
