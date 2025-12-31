// 引入mysql2和dotenv
const mysql = require('mysql2');
require('dotenv').config();

// 创建数据库连接池（提高性能）
const dbPool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  charset: 'utf8mb4' // 支持中文编码
});

// 测试数据库连接
dbPool.getConnection((err, connection) => {
  if (err) {
    console.error('数据库连接失败：', err.message);
    return;
  }
  console.log('数据库连接成功！');
  connection.release(); // 释放连接
});

// 导出连接池（Promise格式，方便异步操作）
module.exports = dbPool.promise();