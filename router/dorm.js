const express = require('express');
const router = express.Router();
const db = require('../config/db');

// 1. 获取所有宿舍列表
router.get('/dorms', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM dorm ORDER BY id DESC');
    res.json({
      code: 200,
      message: '获取宿舍列表成功',
      data: rows
    });
  } catch (err) {
    res.json({
      code: 500,
      message: '获取宿舍列表失败：' + err.message,
      data: null
    });
  }
});

// 2. 添加宿舍
router.post('/dorms', async (req, res) => {
  const { dorm_no, building, bed_total, bed_remain, remark } = req.body;
  try {
    // 判断宿舍号是否已存在
    const [existDorm] = await db.execute('SELECT * FROM dorm WHERE dorm_no = ?', [dorm_no]);
    if (existDorm.length > 0) {
      return res.json({
        code: 400,
        message: '宿舍号已存在，无法重复添加',
        data: null
      });
    }
    // 插入新宿舍（bed_remain不能大于bed_total）
    if (bed_remain > bed_total) {
      return res.json({
        code: 400,
        message: '剩余床位数不能大于总床位数',
        data: null
      });
    }
    const [result] = await db.execute(
      'INSERT INTO dorm (dorm_no, building, bed_total, bed_remain, remark) VALUES (?, ?, ?, ?, ?)',
      [dorm_no, building, bed_total, bed_remain, remark || '']
    );
    res.json({
      code: 200,
      message: '添加宿舍成功',
      data: { id: result.insertId, dorm_no, building, bed_total, bed_remain, remark }
    });
  } catch (err) {
    res.json({
      code: 500,
      message: '添加宿舍失败：' + err.message,
      data: null
    });
  }
});

// 3. 根据ID删除宿舍
router.delete('/dorms/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.execute('DELETE FROM dorm WHERE id = ?', [id]);
    res.json({
      code: 200,
      message: '删除宿舍成功',
      data: null
    });
  } catch (err) {
    res.json({
      code: 500,
      message: '删除宿舍失败：' + err.message,
      data: null
    });
  }
});

// 4. 根据ID修改宿舍信息
router.put('/dorms/:id', async (req, res) => {
  const { id } = req.params;
  const { dorm_no, building, bed_total, bed_remain, remark } = req.body;
  try {
    if (bed_remain > bed_total) {
      return res.json({
        code: 400,
        message: '剩余床位数不能大于总床位数',
        data: null
      });
    }
    await db.execute(
      'UPDATE dorm SET dorm_no = ?, building = ?, bed_total = ?, bed_remain = ?, remark = ? WHERE id = ?',
      [dorm_no, building, bed_total, bed_remain, remark || '', id]
    );
    res.json({
      code: 200,
      message: '修改宿舍信息成功',
      data: { id, dorm_no, building, bed_total, bed_remain, remark }
    });
  } catch (err) {
    res.json({
      code: 500,
      message: '修改宿舍信息失败：' + err.message,
      data: null
    });
  }
});

module.exports = router;