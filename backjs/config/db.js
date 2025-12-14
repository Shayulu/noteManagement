const mysql = require('mysql2');

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'Syl204618',
  database: 'notemanagement'
});

module.exports = db.promise();
