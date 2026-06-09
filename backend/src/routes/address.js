const express = require('express');
const { Address } = require('../models');
const auth = require('../middleware/auth');

const router = express.Router();

// 所有地址接口需要登录
router.use(auth);

// GET /api/address - 获取地址列表
router.get('/', async (req, res) => {
  try {
    const addresses = await Address.findAll({
      where: { user_id: req.userId },
      order: [['is_default', 'DESC'], ['updated_at', 'DESC']]
    });
    res.json({ code: 200, message: '获取成功', data: addresses });
  } catch (error) {
    console.error('获取地址列表失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// GET /api/address/:id - 获取单个地址
router.get('/:id', async (req, res) => {
  try {
    const address = await Address.findOne({
      where: { id: req.params.id, user_id: req.userId }
    });
    if (!address) {
      return res.status(404).json({ code: 404, message: '地址不存在', data: null });
    }
    res.json({ code: 200, message: '获取成功', data: address });
  } catch (error) {
    console.error('获取地址详情失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// POST /api/address - 新增地址
router.post('/', async (req, res) => {
  try {
    const { name, phone, province, city, district, detail, is_default, tag } = req.body;

    if (!name || !phone || !detail) {
      return res.status(400).json({ code: 400, message: '联系人、电话和详细地址不能为空', data: null });
    }

    // 如果设为默认地址，先取消其他默认
    if (is_default === 1) {
      await Address.update(
        { is_default: 0 },
        { where: { user_id: req.userId, is_default: 1 } }
      );
    }

    const address = await Address.create({
      user_id: req.userId,
      name,
      phone,
      province: province || '',
      city: city || '',
      district: district || '',
      detail,
      is_default: is_default || 0,
      tag: tag || ''
    });

    res.json({ code: 200, message: '添加成功', data: address });
  } catch (error) {
    console.error('新增地址失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// PUT /api/address/:id - 修改地址
router.put('/:id', async (req, res) => {
  try {
    const address = await Address.findOne({
      where: { id: req.params.id, user_id: req.userId }
    });
    if (!address) {
      return res.status(404).json({ code: 404, message: '地址不存在', data: null });
    }

    const { name, phone, province, city, district, detail, is_default, tag } = req.body;

    // 如果设为默认地址，先取消其他默认
    if (is_default === 1) {
      await Address.update(
        { is_default: 0 },
        { where: { user_id: req.userId, is_default: 1 } }
      );
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;
    if (province !== undefined) updateData.province = province;
    if (city !== undefined) updateData.city = city;
    if (district !== undefined) updateData.district = district;
    if (detail !== undefined) updateData.detail = detail;
    if (is_default !== undefined) updateData.is_default = is_default;
    if (tag !== undefined) updateData.tag = tag;

    await address.update(updateData);

    res.json({ code: 200, message: '修改成功', data: address });
  } catch (error) {
    console.error('修改地址失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// DELETE /api/address/:id - 删除地址
router.delete('/:id', async (req, res) => {
  try {
    const address = await Address.findOne({
      where: { id: req.params.id, user_id: req.userId }
    });
    if (!address) {
      return res.status(404).json({ code: 404, message: '地址不存在', data: null });
    }

    await address.destroy();
    res.json({ code: 200, message: '删除成功', data: null });
  } catch (error) {
    console.error('删除地址失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// PUT /api/address/:id/default - 设为默认地址
router.put('/:id/default', async (req, res) => {
  try {
    const address = await Address.findOne({
      where: { id: req.params.id, user_id: req.userId }
    });
    if (!address) {
      return res.status(404).json({ code: 404, message: '地址不存在', data: null });
    }

    // 取消其他默认
    await Address.update(
      { is_default: 0 },
      { where: { user_id: req.userId, is_default: 1 } }
    );

    // 设为默认
    await address.update({ is_default: 1 });

    res.json({ code: 200, message: '设置成功', data: address });
  } catch (error) {
    console.error('设置默认地址失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

module.exports = router;
