const express = require('express');
const router = express.Router();
const db = require('../config/db');

// 1. 获取所有入住记录（关联学生和宿舍信息）
router.get('/dormAssigns', async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT 
        da.id, da.student_id, da.dorm_id, da.assign_time, da.remark,
        s.student_no, s.name AS student_name, s.gender, s.major,
        d.dorm_no, d.building
      FROM dorm_assign da
      LEFT JOIN student s ON da.student_id = s.id
      LEFT JOIN dorm d ON da.dorm_id = d.id
      ORDER BY da.id DESC
    `);
    res.json({
      code: 200,
      message: '获取入住记录成功',
      data: rows
    });
  } catch (err) {
    res.json({
      code: 500,
      message: '获取入住记录失败：' + err.message,
      data: null
    });
  }
});

// 2. 分配学生入住宿舍
router.post('/dormAssigns', async (req, res) => {
  const { student_id, dorm_id, remark } = req.body;
  try {
    // 1. 判断学生是否已入住
    const [existAssign] = await db.execute('SELECT * FROM dorm_assign WHERE student_id = ?', [student_id]);
    if (existAssign.length > 0) {
      return res.json({
        code: 400,
        message: '该学生已分配宿舍，请勿重复分配',
        data: null
      });
    }
    // 2. 判断宿舍是否有剩余床位
    const [dormInfo] = await db.execute('SELECT bed_remain FROM dorm WHERE id = ?', [dorm_id]);
    if (dormInfo.length === 0) {
      return res.json({
        code: 400,
        message: '该宿舍不存在',
        data: null
      });
    }
    if (dormInfo[0].bed_remain <= 0) {
      return res.json({
        code: 400,
        message: '该宿舍无剩余床位，无法分配',
        data: null
      });
    }
    // 3. 插入入住记录
    await db.execute(
      'INSERT INTO dorm_assign (student_id, dorm_id, remark) VALUES (?, ?, ?)',
      [student_id, dorm_id, remark || '']
    );
    // 4. 更新宿舍剩余床位数（减1）
    await db.execute('UPDATE dorm SET bed_remain = bed_remain - 1 WHERE id = ?', [dorm_id]);
    res.json({
      code: 200,
      message: '宿舍分配成功',
      data: null
    });
  } catch (err) {
    res.json({
      code: 500,
      message: '宿舍分配失败：' + err.message,
      data: null
    });
  }
});

// 3. 根据ID删除入住记录（同时恢复宿舍床位）
router.delete('/dormAssigns/:id', async (req, res) => {
  const { id } = req.params;
  try {
    // 1. 获取入住记录对应的宿舍ID
    const [assignInfo] = await db.execute('SELECT dorm_id FROM dorm_assign WHERE id = ?', [id]);
    if (assignInfo.length === 0) {
      return res.json({
        code: 400,
        message: '该入住记录不存在',
        data: null
      });
    }
    const dorm_id = assignInfo[0].dorm_id;
    // 2. 删除入住记录
    await db.execute('DELETE FROM dorm_assign WHERE id = ?', [id]);
    // 3. 更新宿舍剩余床位数（加1）
    await db.execute('UPDATE dorm SET bed_remain = bed_remain + 1 WHERE id = ?', [dorm_id]);
    res.json({
      code: 200,
      message: '取消入住成功',
      data: null
    });
  } catch (err) {
    res.json({
      code: 500,
      message: '取消入住失败：' + err.message,
      data: null
    });
  }
});

module.exports = router;