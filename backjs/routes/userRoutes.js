const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middle/auth');

// 登录校验
router.use(authMiddleware);
// 仅管理员可操作
router.use(authMiddleware.adminOnly);

// 创建用户（可选管理员）
router.post('/', userController.createUser);

// 获取全部用户
router.get('/', userController.getUsers);

// 更新角色（设为管理员或普通用户）
router.patch('/:id/role', userController.updateRole);

// 删除用户
router.delete('/:id', userController.deleteUser);

module.exports = router;
