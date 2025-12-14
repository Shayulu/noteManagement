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
		const [[target]] = await db.query('SELECT id, username, role FROM users WHERE id=?', [id]);
		if (!target) return res.status(404).json({ msg: '用户不存在' });
		const [[requester]] = await db.query('SELECT id, username, role FROM users WHERE id=?', [requesterId]);

		// 最高管理员 test 不能被删除
		if (target.username === 'test') {
			return res.status(403).json({ msg: '禁止删除最高管理员 test' });
		}

		// 非 test 管理员不能删除任何管理员账号
		if (target.role === 'admin' && requester?.username !== 'test') {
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
		// 查询目标用户与当前操作者信息
		const [[target]] = await db.query('SELECT id, username, role, granted_by FROM users WHERE id=?', [id]);
		if (!target) return res.status(404).json({ msg: '用户不存在' });

		const [[requester]] = await db.query('SELECT id, username, role FROM users WHERE id=?', [req.user.id]);

		// 保护最高管理员 test：任何人不可撤销/更改其角色
		if (target.username === 'test') {
			return res.status(403).json({ msg: '禁止修改最高管理员 test 的角色' });
		}

		const isSuperAdmin = requester?.username === 'test';

		if (role === 'admin') {
			await db.query('UPDATE users SET role="admin", granted_by=? WHERE id=?', [req.user.id, id]);
			return res.json({ msg: '角色已更新', role });
		}

		// role === 'user'，撤销管理员
		if (target.role !== 'admin') {
			return res.status(400).json({ msg: '目标用户不是管理员' });
		}

		const canDemote = isSuperAdmin || target.granted_by === req.user.id;
		if (!canDemote) {
			return res.status(403).json({ msg: '无权撤销该管理员' });
		}

		await db.query('UPDATE users SET role="user", granted_by=NULL WHERE id=?', [id]);
		res.json({ msg: '角色已更新', role: 'user' });
	} catch (err) {
		console.error(err);
		res.status(500).json({ msg: '更新失败' });
	}
};
