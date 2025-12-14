const jwt = require('jsonwebtoken');

// 验证是否登录
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ msg: '未登录' });

  try {
    const decoded = jwt.verify(token, 'note_secret'); // token 解码
    req.user = decoded; // { id, role }
    next();
  } catch (err) {
    res.status(401).json({ msg: '无效token' });
  }
}

// 验证是否管理员
function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ msg: '权限不足' }); // 返回 403
  }
  next();
}

module.exports = authMiddleware;
module.exports.adminOnly = adminOnly;
