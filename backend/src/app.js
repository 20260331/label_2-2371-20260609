const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { sequelize, Category } = require('./models');

const authRoutes = require('./routes/auth');
const shopRoutes = require('./routes/shops');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
const addressRoutes = require('./routes/address');

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());
app.use(morgan('combined'));

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/shops', shopRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/address', addressRoutes);

// 分类接口（独立）
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await Category.findAll({ order: [['sort_order', 'ASC']] });
    res.json({ code: 200, message: '获取成功', data: categories });
  } catch (error) {
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ code: 200, message: 'ok', data: null });
});

// 全局错误处理
app.use((err, req, res, next) => {
  console.error('全局错误:', err.message);
  res.status(500).json({ code: 500, message: '服务器内部错误', data: null });
});

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('数据库连接成功');
    await sequelize.sync();
    console.log('数据库模型同步完成');
    const seed = require('./seed/seed');
    await seed();
    app.listen(PORT, () => {
      console.log(`外卖服务后端已启动，端口 ${PORT}`);
    });
  } catch (error) {
    console.error('启动失败:', error.message);
    process.exit(1);
  }
}

startServer();
