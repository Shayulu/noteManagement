const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  const { username, password, email } = req.body;
  const hash = await bcrypt.hash(password, 10);
  await db.query(
    'INSERT INTO users (username,password,email) VALUES (?,?,?)',
    [username, hash, email]
  );
  res.json({ msg: '注册成功' });
};

exports.login = async (req, res) => {
  const { username, password } = req.body;
  const [rows] = await db.query('SELECT * FROM users WHERE username=?', [username]);
  if (!rows.length) return res.status(400).json({ msg: '用户不存在' });

  const ok = await bcrypt.compare(password, rows[0].password);
  if (!ok) return res.status(400).json({ msg: '密码错误' });

  const token = jwt.sign(
    { id: rows[0].id, role: rows[0].role },
    'note_secret',
    { expiresIn: '7d' }
  );

  res.json({ token, role: rows[0].role });
};
