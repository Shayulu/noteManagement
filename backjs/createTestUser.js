const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

async function run() {
  // 1. 连接数据库
  const connection = await mysql.createConnection({
    host: 'localhost',      // MySQL 主机
    user: 'root',           // 数据库用户名
    password: 'Syl204618', // 修改成你的 MySQL 密码
    database: 'noteManagement'
  });

  // 2. 加密密码
  const hash = await bcrypt.hash('123456', 10); // 123456 是明文密码

  // 3. 插入测试用户
  await connection.execute(
    'INSERT INTO users (username,password,email,role) VALUES (?,?,?,?)',
    ['test', hash, 'test@test.com', 'user']
  );

  console.log('测试用户创建成功！用户名：test，密码：123456');
  await connection.end();
}

run().catch(err => console.error(err));
