const express = require('express');
const router = express.Router();

// 先留一个测试接口，防止 app.use 报错
router.get('/test', (req, res) => {
  res.json({ msg: 'user route ok' });
});

module.exports = router;
