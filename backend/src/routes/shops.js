const express = require('express');
const { Op } = require('sequelize');
const { Shop, Category, MenuCategory, MenuItem } = require('../models');

const router = express.Router();

// GET /api/shops — 商家列表
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, keyword, category_id, sort = 'default' } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = { status: 1 };
    if (keyword) {
      where.name = { [Op.like]: `%${keyword}%` };
    }
    if (category_id) {
      where.category_id = parseInt(category_id);
    }

    let order = [['id', 'ASC']];
    switch (sort) {
      case 'sales':
        order = [['monthly_sales', 'DESC']];
        break;
      case 'rating':
        order = [['rating', 'DESC']];
        break;
      case 'delivery_fee':
        order = [['delivery_fee', 'ASC']];
        break;
      default:
        order = [['id', 'ASC']];
    }

    const { rows: list, count: total } = await Shop.findAndCountAll({
      where,
      include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }],
      order,
      offset,
      limit: parseInt(limit)
    });

    res.json({
      code: 200,
      message: '获取成功',
      data: { list, total, page: parseInt(page), limit: parseInt(limit) }
    });
  } catch (error) {
    console.error('获取商家列表失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// GET /api/shops/:id — 商家详情
router.get('/:id', async (req, res) => {
  try {
    const shop = await Shop.findByPk(req.params.id, {
      include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }]
    });
    if (!shop) {
      return res.status(404).json({ code: 404, message: '商家不存在', data: null });
    }
    res.json({ code: 200, message: '获取成功', data: shop });
  } catch (error) {
    console.error('获取商家详情失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// GET /api/shops/:shopId/menu — 获取商家菜单
router.get('/:shopId/menu', async (req, res) => {
  try {
    const shop = await Shop.findByPk(req.params.shopId, {
      attributes: ['id', 'name', 'image', 'rating', 'monthly_sales', 'delivery_fee', 'min_price', 'delivery_time']
    });
    if (!shop) {
      return res.status(404).json({ code: 404, message: '商家不存在', data: null });
    }

    const menu = await MenuCategory.findAll({
      where: { shop_id: req.params.shopId },
      include: [{
        model: MenuItem,
        as: 'items',
        where: { status: 1 },
        required: false,
        order: [['monthly_sales', 'DESC']]
      }],
      order: [['sort_order', 'ASC']]
    });

    res.json({ code: 200, message: '获取成功', data: { shop, menu } });
  } catch (error) {
    console.error('获取菜单失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// GET /api/shops/:shopId/menu/:itemId — 菜品详情
router.get('/:shopId/menu/:itemId', async (req, res) => {
  try {
    const item = await MenuItem.findOne({
      where: { id: req.params.itemId, shop_id: req.params.shopId }
    });
    if (!item) {
      return res.status(404).json({ code: 404, message: '菜品不存在', data: null });
    }
    res.json({ code: 200, message: '获取成功', data: item });
  } catch (error) {
    console.error('获取菜品详情失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

module.exports = router;
