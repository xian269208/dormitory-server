const express = require('express');
const router = express.Router();
const db = require('../config/db');

// 1. 获取所有学生列表
router.get('/students', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM student ORDER BY id DESC');
    res.json({
      code: 200,
      message: '获取学生列表成功',
      data: rows
    });
  } catch (err) {
    res.json({
      code: 500,
      message: '获取学生列表失败：' + err.message,
      data: null
    });
  }
});

// 2. 添加学生
router.post('/students', async (req, res) => {
  const { student_no, name, gender, major, phone } = req.body;
  try {
    // 先判断学号是否已存在
    const [existStudent] = await db.execute('SELECT * FROM student WHERE student_no = ?', [student_no]);
    if (existStudent.length > 0) {
      return res.json({
        code: 400,
        message: '学号已存在，无法重复添加',
        data: null
      });
    }
    // 插入新学生
    const [result] = await db.execute(
      'INSERT INTO student (student_no, name, gender, major, phone) VALUES (?, ?, ?, ?, ?)',
      [student_no, name, gender, major, phone || '']
    );
    res.json({
      code: 200,
      message: '添加学生成功',
      data: { id: result.insertId, student_no, name, gender, major, phone }
    });
  } catch (err) {
    res.json({
      code: 500,
      message: '添加学生失败：' + err.message,
      data: null
    });
  }
});

// 3. 根据ID删除学生
router.delete('/students/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.execute('DELETE FROM student WHERE id = ?', [id]);
    res.json({
      code: 200,
      message: '删除学生成功',
      data: null
    });
  } catch (err) {
    res.json({
      code: 500,
      message: '删除学生失败：' + err.message,
      data: null
    });
  }
});

// 4. 根据ID修改学生信息
router.put('/students/:id', async (req, res) => {
  const { id } = req.params;
  const { student_no, name, gender, major, phone } = req.body;
  try {
    await db.execute(
      'UPDATE student SET student_no = ?, name = ?, gender = ?, major = ?, phone = ? WHERE id = ?',
      [student_no, name, gender, major, phone || '', id]
    );
    res.json({
      code: 200,
      message: '修改学生信息成功',
      data: { id, student_no, name, gender, major, phone }
    });
  } catch (err) {
    res.json({
      code: 500,
      message: '修改学生信息失败：' + err.message,
      data: null
    });
  }
});

module.exports = router;