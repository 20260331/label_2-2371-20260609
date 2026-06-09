const express = require('express');
const { Order, OrderItem, Cart, CartItem, MenuItem, Shop } = require('../models');
const auth = require('../middleware/auth');

const router = express.Router();

// 所有订单接口需认证
router.use(auth);

// 生成订单号
function generateOrderNo() {
  const now = Date.now().toString();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return 'WM' + now + random;
}

// POST /api/orders — 创建订单
router.post('/', async (req, res) => {
  try {
    const { shop_id, address, phone, remark = '' } = req.body;

    if (!shop_id || !address || !phone) {
      return res.status(400).json({ code: 400, message: '请填写完整的订单信息', data: null });
    }

    // 获取购物车
    const cart = await Cart.findOne({ where: { user_id: req.userId } });
    if (!cart || cart.shop_id !== parseInt(shop_id)) {
      return res.status(400).json({ code: 400, message: '购物车为空或商家不匹配', data: null });
    }

    const cartItems = await CartItem.findAll({
      where: { cart_id: cart.id },
      include: [{ model: MenuItem, as: 'menuItem' }]
    });

    if (cartItems.length === 0) {
      return res.status(400).json({ code: 400, message: '购物车为空', data: null });
    }

    // 获取商家信息
    const shop = await Shop.findByPk(shop_id);
    if (!shop) {
      return res.status(404).json({ code: 404, message: '商家不存在', data: null });
    }

    // 计算总价
    let totalPrice = 0;
    const orderItemsData = cartItems.map(item => {
      const subtotal = parseFloat(item.menuItem.price) * item.quantity;
      totalPrice += subtotal;
      return {
        menu_item_id: item.menu_item_id,
        name: item.menuItem.name,
        price: item.menuItem.price,
        quantity: item.quantity,
        subtotal: subtotal.toFixed(2)
      };
    });

    const deliveryFee = parseFloat(shop.delivery_fee);
    const actualPrice = totalPrice + deliveryFee;

    // 创建订单
    const order = await Order.create({
      order_no: generateOrderNo(),
      user_id: req.userId,
      shop_id: parseInt(shop_id),
      total_price: totalPrice.toFixed(2),
      delivery_fee: deliveryFee.toFixed(2),
      actual_price: actualPrice.toFixed(2),
      address,
      phone,
      remark,
      status: 'pending'
    });

    // 批量创建订单明细
    const orderItems = orderItemsData.map(item => ({
      ...item,
      order_id: order.id
    }));
    await OrderItem.bulkCreate(orderItems);

    // 清空购物车
    await CartItem.destroy({ where: { cart_id: cart.id } });
    await cart.update({ shop_id: null });

    res.json({
      code: 200,
      message: '下单成功',
      data: {
        id: order.id,
        order_no: order.order_no,
        total_price: order.total_price,
        delivery_fee: order.delivery_fee,
        actual_price: order.actual_price,
        status: order.status,
        created_at: order.created_at
      }
    });
  } catch (error) {
    console.error('创建订单失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// GET /api/orders — 获取订单列表
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const where = { user_id: req.userId };
    if (status) {
      where.status = status;
    }

    const orders = await Order.findAll({
      where,
      include: [
        { model: Shop, as: 'shop', attributes: ['id', 'name', 'image'] },
        { model: OrderItem, as: 'items' }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({ code: 200, message: '获取成功', data: orders });
  } catch (error) {
    console.error('获取订单列表失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// GET /api/orders/:id — 获取订单详情
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, user_id: req.userId },
      include: [
        { model: Shop, as: 'shop', attributes: ['id', 'name', 'image', 'phone'] },
        { model: OrderItem, as: 'items' }
      ]
    });

    if (!order) {
      return res.status(404).json({ code: 404, message: '订单不存在', data: null });
    }

    res.json({ code: 200, message: '获取成功', data: order });
  } catch (error) {
    console.error('获取订单详情失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// PUT /api/orders/:id/cancel — 取消订单
router.put('/:id/cancel', async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, user_id: req.userId }
    });

    if (!order) {
      return res.status(404).json({ code: 404, message: '订单不存在', data: null });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ code: 400, message: '只有待支付订单可以取消', data: null });
    }

    await order.update({ status: 'cancelled' });
    res.json({ code: 200, message: '取消成功', data: { id: order.id, status: 'cancelled' } });
  } catch (error) {
    console.error('取消订单失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// PUT /api/orders/:id/pay — 模拟支付
router.put('/:id/pay', async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, user_id: req.userId }
    });

    if (!order) {
      return res.status(404).json({ code: 404, message: '订单不存在', data: null });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ code: 400, message: '只有待支付订单可以支付', data: null });
    }

    await order.update({ status: 'paid' });
    res.json({ code: 200, message: '支付成功', data: { id: order.id, status: 'paid' } });
  } catch (error) {
    console.error('支付失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

module.exports = router;
