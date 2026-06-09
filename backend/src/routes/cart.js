const express = require('express');
const { Cart, CartItem, MenuItem, Shop } = require('../models');
const auth = require('../middleware/auth');

const router = express.Router();

// 所有购物车接口需认证
router.use(auth);

// GET /api/cart — 获取购物车
router.get('/', async (req, res) => {
  try {
    const [cart] = await Cart.findOrCreate({
      where: { user_id: req.userId },
      defaults: { user_id: req.userId, shop_id: null }
    });

    const items = await CartItem.findAll({
      where: { cart_id: cart.id },
      include: [{
        model: MenuItem,
        as: 'menuItem',
        attributes: ['id', 'name', 'image', 'price', 'status']
      }]
    });

    let totalPrice = 0;
    const itemList = items.map(item => {
      const subtotal = parseFloat(item.menuItem.price) * item.quantity;
      totalPrice += subtotal;
      return {
        id: item.id,
        menu_item_id: item.menu_item_id,
        quantity: item.quantity,
        name: item.menuItem.name,
        image: item.menuItem.image,
        price: item.menuItem.price,
        subtotal: subtotal.toFixed(2)
      };
    });

    let shop = null;
    if (cart.shop_id) {
      shop = await Shop.findByPk(cart.shop_id, {
        attributes: ['id', 'name', 'image', 'delivery_fee', 'min_price']
      });
    }

    res.json({
      code: 200,
      message: '获取成功',
      data: {
        shop,
        items: itemList,
        totalPrice: totalPrice.toFixed(2),
        totalCount: items.reduce((sum, item) => sum + item.quantity, 0)
      }
    });
  } catch (error) {
    console.error('获取购物车失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// POST /api/cart/add — 添加菜品
router.post('/add', async (req, res) => {
  try {
    const { shop_id, menu_item_id, quantity = 1 } = req.body;

    if (!shop_id || !menu_item_id) {
      return res.status(400).json({ code: 400, message: '参数不完整', data: null });
    }

    const [cart] = await Cart.findOrCreate({
      where: { user_id: req.userId },
      defaults: { user_id: req.userId, shop_id }
    });

    // 如果购物车已有不同商家的商品，先清空
    if (cart.shop_id && cart.shop_id !== parseInt(shop_id)) {
      await CartItem.destroy({ where: { cart_id: cart.id } });
      await cart.update({ shop_id });
    } else if (!cart.shop_id) {
      await cart.update({ shop_id });
    }

    // 检查是否已在购物车中
    const existingItem = await CartItem.findOne({
      where: { cart_id: cart.id, menu_item_id }
    });

    if (existingItem) {
      await existingItem.update({ quantity: existingItem.quantity + parseInt(quantity) });
    } else {
      await CartItem.create({ cart_id: cart.id, menu_item_id, quantity: parseInt(quantity) });
    }

    res.json({ code: 200, message: '添加成功', data: null });
  } catch (error) {
    console.error('添加购物车失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// PUT /api/cart/update — 更新数量
router.put('/update', async (req, res) => {
  try {
    const { cart_item_id, quantity } = req.body;

    if (!cart_item_id || quantity === undefined) {
      return res.status(400).json({ code: 400, message: '参数不完整', data: null });
    }

    const cart = await Cart.findOne({ where: { user_id: req.userId } });
    if (!cart) {
      return res.status(404).json({ code: 404, message: '购物车不存在', data: null });
    }

    const cartItem = await CartItem.findOne({
      where: { id: cart_item_id, cart_id: cart.id }
    });
    if (!cartItem) {
      return res.status(404).json({ code: 404, message: '购物车项不存在', data: null });
    }

    if (parseInt(quantity) <= 0) {
      await cartItem.destroy();
    } else {
      await cartItem.update({ quantity: parseInt(quantity) });
    }

    res.json({ code: 200, message: '更新成功', data: null });
  } catch (error) {
    console.error('更新购物车失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// DELETE /api/cart/remove/:itemId — 移除单个菜品
router.delete('/remove/:itemId', async (req, res) => {
  try {
    const cart = await Cart.findOne({ where: { user_id: req.userId } });
    if (!cart) {
      return res.status(404).json({ code: 404, message: '购物车不存在', data: null });
    }

    const deleted = await CartItem.destroy({
      where: { id: req.params.itemId, cart_id: cart.id }
    });

    if (!deleted) {
      return res.status(404).json({ code: 404, message: '购物车项不存在', data: null });
    }

    res.json({ code: 200, message: '删除成功', data: null });
  } catch (error) {
    console.error('删除购物车项失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// DELETE /api/cart/clear — 清空购物车
router.delete('/clear', async (req, res) => {
  try {
    const cart = await Cart.findOne({ where: { user_id: req.userId } });
    if (!cart) {
      return res.status(404).json({ code: 404, message: '购物车不存在', data: null });
    }

    await CartItem.destroy({ where: { cart_id: cart.id } });
    await cart.update({ shop_id: null });

    res.json({ code: 200, message: '清空成功', data: null });
  } catch (error) {
    console.error('清空购物车失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

module.exports = router;
