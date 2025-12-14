const db = require('../config/db');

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
