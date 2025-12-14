const db = require('../config/db');

const safeParseContent = value => {
  if (!value) return {};
  if (typeof value === 'object') return value; // mysql2 JSON 列已解析
  try {
    return JSON.parse(value);
  } catch (err) {
    return {};
  }
};

const serializeContent = value => {
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value || {});
  } catch (err) {
    return '{}';
  }
};

// 获取当前用户笔记列表，可按类型筛选
exports.getNotes = async (req, res) => {
  const userId = req.user.id; // auth 中间件解析 token 后挂在 req.user
  const typeId = req.query.typeId; // 可选筛选

  let sql = 'SELECT n.id, n.title, n.description, n.type_id, n.is_favorite, n.created_at, n.updated_at, nt.name as type_name FROM notes n LEFT JOIN note_types nt ON n.type_id = nt.id WHERE n.user_id=?';
  const params = [userId];

  if (typeId) {
    sql += ' AND n.type_id=?';
    params.push(typeId);
  }

  const [rows] = await db.query(sql, params);
  res.json(rows);
};

// 根据 ID 获取单条笔记（含类型名）
exports.getNoteById = async (req, res) => {
  const noteId = req.params.id;
  const userId = req.user.id;

  const [rows] = await db.query(
    'SELECT n.id, n.title, n.description, n.content, n.type_id, n.is_favorite, n.created_at, n.updated_at, nt.name as type_name FROM notes n LEFT JOIN note_types nt ON n.type_id = nt.id WHERE n.id=? AND n.user_id=?',
    [noteId, userId]
  );

  if (!rows.length) return res.status(404).json({ msg: '笔记不存在' });

  const note = rows[0];
  note.content = safeParseContent(note.content);

  res.json(note);
};

// 新建笔记
exports.createNote = async (req, res) => {
  const { title, description, content, type_id } = req.body;
  const userId = req.user.id;

  const [result] = await db.query(
    'INSERT INTO notes (title, description, content, type_id, user_id) VALUES (?,?,?,?,?)',
    [title, description || null, serializeContent(content), type_id, userId]
  );

  res.json({ id: result.insertId, msg: '创建成功' });
};

// 更新笔记
exports.updateNote = async (req, res) => {
  const noteId = req.params.id;
  const userId = req.user.id;
  const { title, description, content, type_id } = req.body;

  // 确认存在
  const [rows] = await db.query('SELECT id FROM notes WHERE id=? AND user_id=?', [noteId, userId]);
  if (!rows.length) return res.status(404).json({ msg: '笔记不存在' });

  await db.query(
    'UPDATE notes SET title=?, description=?, content=?, type_id=? WHERE id=? AND user_id=?',
    [title, description || null, serializeContent(content), type_id, noteId, userId]
  );

  res.json({ msg: '更新成功' });
};

// 删除笔记
exports.deleteNote = async (req, res) => {
  const noteId = req.params.id;
  const userId = req.user.id;

  await db.query('DELETE FROM notes WHERE id=? AND user_id=?', [noteId, userId]);
  res.json({ msg: '删除成功' });
};

// 收藏 / 取消收藏
exports.toggleFavorite = async (req, res) => {
  const noteId = req.params.id;
  const userId = req.user.id;

  // 查询当前状态
  const [rows] = await db.query('SELECT is_favorite FROM notes WHERE id=? AND user_id=?', [noteId, userId]);
  if (!rows.length) return res.status(404).json({ msg: '笔记不存在' });

  const newFav = !rows[0].is_favorite;
  await db.query('UPDATE notes SET is_favorite=? WHERE id=? AND user_id=?', [newFav, noteId, userId]);

  res.json({ is_favorite: newFav });
};

// 获取所有笔记类型
exports.getTypes = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM note_types');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: '获取笔记类型失败' });
  }
};
