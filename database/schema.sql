-- 说明：本脚本基于 MySQL 8 语法，MySQL 5.7 也可运行；不要在 SQL Server 上执行。

-- 初始化数据库与表结构，确保笔记数据可持久化
CREATE DATABASE IF NOT EXISTS notemanagement
	DEFAULT CHARACTER SET utf8mb4
	COLLATE utf8mb4_unicode_ci;

USE notemanagement;

-- 用户表：存放登录账号与角色
CREATE TABLE IF NOT EXISTS users (
	id INT AUTO_INCREMENT PRIMARY KEY,
	username VARCHAR(50) NOT NULL UNIQUE,
	password VARCHAR(255) NOT NULL,
	email VARCHAR(120),
	role ENUM('user','admin') DEFAULT 'user',
	granted_by INT NULL,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT fk_granted_by_user FOREIGN KEY (granted_by)
		REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
);

-- 若已存在 users 表且缺少 granted_by，可执行（低版本不支持 IF NOT EXISTS）：
-- ALTER TABLE users ADD COLUMN granted_by INT NULL;
-- ALTER TABLE users ADD CONSTRAINT fk_granted_by_user FOREIGN KEY (granted_by) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE;

-- 笔记类型表：用于分类
CREATE TABLE IF NOT EXISTS note_types (
	id INT AUTO_INCREMENT PRIMARY KEY,
	name VARCHAR(50) NOT NULL,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 笔记表：正文存 JSON 字符串
CREATE TABLE IF NOT EXISTS notes (
	id INT AUTO_INCREMENT PRIMARY KEY,
	title VARCHAR(200) NOT NULL,
	description VARCHAR(500) DEFAULT NULL,
	content JSON,
	type_id INT,
	user_id INT NOT NULL,
	is_favorite TINYINT(1) DEFAULT 0,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT fk_note_type FOREIGN KEY (type_id) REFERENCES note_types(id) ON DELETE SET NULL ON UPDATE CASCADE,
	CONSTRAINT fk_note_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
	INDEX idx_note_user (user_id),
	INDEX idx_note_type (type_id)
);

-- 预置几个类型，重复执行不会报错
INSERT INTO note_types (name)
VALUES ('文档'), ('表格'), ('PPT'), ('画布'), ('流程图'), ('混合')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- 可选：手动插入一个管理员账户（密码需为 bcrypt 哈希）
-- 示例：请先用 /api/auth/register 创建管理员，或将 <bcrypt-hash> 换成用 bcrypt 生成的哈希
-- INSERT INTO users (username, password, role, email)
-- VALUES ('admin', '<bcrypt-hash>', 'admin', 'admin@example.com')
-- ON DUPLICATE KEY UPDATE username = username;

