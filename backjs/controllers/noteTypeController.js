const db = require('../config/db');

// 新增笔记类型
exports.createType = async (req, res) => {
  const { name } = req.body;
  try {
    await db.query('INSERT INTO note_types (name) VALUES (?)', [name]);
    res.json({ msg: '新增成功' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: '新增失败' });
  }
};

// 删除笔记类型
exports.deleteType = async (req, res) => {
  const id = req.params.id;
  try {
    await db.query('DELETE FROM note_types WHERE id=?', [id]);
    res.json({ msg: '删除成功' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: '删除失败' });
  }
};
