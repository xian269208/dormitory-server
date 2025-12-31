const express = require('express');
const cors = require('cors');
require('dotenv').config();
// 引入路由
const studentRouter = require('./router/student');
const dormRouter = require('./router/dorm');
const dormAssignRouter = require('./router/dormAssign');

// 创建Express实例
const app = express();
const port = process.env.SERVER_PORT || 3000;

// 中间件配置
app.use(cors()); // 允许所有跨域请求
app.use(express.json()); // 解析JSON格式请求体
app.use(express.urlencoded({ extended: true })); // 解析表单格式请求体

// 挂载路由（接口前缀/api）
app.use('/api', studentRouter);
app.use('/api', dormRouter);
app.use('/api', dormAssignRouter);

// 启动服务器
app.listen(port, () => {
  console.log(`后端服务器运行在：http://localhost:${port}`);
});
// 根路径返回简单信息，避免 404 错误
app.get('/', (req, res) => {
  res.send('Dormitory Server 已启动');
});