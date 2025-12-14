const db = require('../config/db');
const bcrypt = require('bcryptjs');

// 获取所有用户（管理员权限）
exports.getUsers = async (req, res) => {
	try {
		const [rows] = await db.query(
			'SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC'
		);
		res.json(rows);
	} catch (err) {
		console.error(err);
		res.status(500).json({ msg: '获取用户列表失败' });
	}
};

// 创建用户（可选设为管理员）
exports.createUser = async (req, res) => {
	const { username, password, email, role } = req.body;
	if (!username || !password) {
		return res.status(400).json({ msg: '用户名和密码不能为空' });
	}
	const finalRole = role === 'admin' ? 'admin' : 'user';
	try {
		const hash = await bcrypt.hash(password, 10);
		const [result] = await db.query(
			'INSERT INTO users (username, password, email, role) VALUES (?,?,?,?)',
			[username, hash, email || null, finalRole]
		);
		res.json({ id: result.insertId, msg: '创建成功', role: finalRole });
	} catch (err) {
		if (err.code === 'ER_DUP_ENTRY') {
			return res.status(400).json({ msg: '用户名已存在' });
		}
		console.error(err);
		res.status(500).json({ msg: '创建失败' });
	}
};

// 删除用户（禁止删除自己与其他管理员）
exports.deleteUser = async (req, res) => {
	const id = Number(req.params.id);
	const requesterId = req.user.id;

	if (id === requesterId) {
		return res.status(400).json({ msg: '不能删除当前登录的账号' });
	}

	try {
		const [rows] = await db.query('SELECT role FROM users WHERE id=?', [id]);
		if (!rows.length) return res.status(404).json({ msg: '用户不存在' });

		if (rows[0].role === 'admin') {
			return res.status(403).json({ msg: '禁止删除管理员账号' });
		}

		await db.query('DELETE FROM users WHERE id=?', [id]);
		res.json({ msg: '删除成功' });
	} catch (err) {
		console.error(err);
		res.status(500).json({ msg: '删除失败' });
	}
};

// 更新用户角色（仅管理员）
exports.updateRole = async (req, res) => {
	const id = Number(req.params.id);
	const { role } = req.body;
	if (!['admin', 'user'].includes(role)) {
		return res.status(400).json({ msg: '角色不合法' });
	}
	// 禁止修改自己角色，避免误锁
	if (id === req.user.id) {
		return res.status(400).json({ msg: '不能修改自己的角色' });
	}
	try {
		const [rows] = await db.query('SELECT role FROM users WHERE id=?', [id]);
		if (!rows.length) return res.status(404).json({ msg: '用户不存在' });

		await db.query('UPDATE users SET role=? WHERE id=?', [role, id]);
		res.json({ msg: '角色已更新', role });
	} catch (err) {
		console.error(err);
		res.status(500).json({ msg: '更新失败' });
	}
};
