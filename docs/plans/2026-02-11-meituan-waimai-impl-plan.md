# 美团外卖类微信小程序 实现计划

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 构建一个类似美团外卖的微信小程序 MVP，包含商家浏览、菜单查看、购物车、下单和订单管理五大核心功能。

**Architecture:** 前后端分离架构。前端使用微信小程序原生框架（WXML+WXSS+JS），后端使用 Node.js + Express + Sequelize ORM，数据库为 MySQL 8.0，通过 Docker Compose 编排服务。后端提供 RESTful API，前端通过 wx.request 调用。

**Tech Stack:** 微信小程序原生、Node.js、Express、Sequelize、MySQL 8.0、Docker、bcryptjs、jsonwebtoken

**设计文档:** `label-2371/docs/2026-02-11-meituan-waimai-miniprogram-design.md`

---

## Task 1: 项目基础脚手架

**Files:**
- Create: `label-2371/docker-compose.yml`
- Create: `label-2371/.gitignore`
- Create: `label-2371/.dockerignore`
- Create: `label-2371/README.md`

**Step 1: 创建 docker-compose.yml**

```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    container_name: waimai-mysql
    restart: always
    ports:
      - "3306:3306"
    environment:
      MYSQL_ROOT_PASSWORD: root123456
      MYSQL_DATABASE: waimai_db
      MYSQL_CHARSET: utf8mb4
    volumes:
      - mysql_data:/var/lib/mysql
      - ./mysql/init.sql:/docker-entrypoint-initdb.d/init.sql
    command: --default-authentication-plugin=mysql_native_password --character-set-server=utf8mb4 --collation-server=utf8mb4_unicode_ci
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - waimai-network

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: waimai-backend
    restart: always
    ports:
      - "8000:8000"
    environment:
      NODE_ENV: production
      DB_HOST: mysql
      DB_PORT: 3306
      DB_USER: root
      DB_PASSWORD: root123456
      DB_NAME: waimai_db
      JWT_SECRET: waimai_jwt_secret_2026
      PORT: 8000
    depends_on:
      mysql:
        condition: service_healthy
    networks:
      - waimai-network

volumes:
  mysql_data:

networks:
  waimai-network:
    driver: bridge
```

**Step 2: 创建 .gitignore**

```
node_modules/
.DS_Store
*.log
```

**Step 3: 创建 .dockerignore**

```
node_modules
.git
.DS_Store
*.md
frontend
```

**Step 4: 创建 README.md**

参照设计文档第9节，包含：项目简介、技术栈表格、How to Run（docker compose up -d）、Services 表格（后端 http://localhost:8000、MySQL localhost:3306）、测试账号（user1/123456、user2/123456）、Verification curl 命令（登录、获取分类、获取商家列表、获取菜单、添加购物车、创建订单、查看订单）、前端运行说明、API 接口列表（认证4个、商家3个、菜单2个、购物车5个、订单5个）。

**Step 5: Commit**

```bash
cd label-2371
git add docker-compose.yml .gitignore .dockerignore README.md
git commit -m "feat: 项目基础脚手架"
```

---

## Task 2: 后端基础框架

**Files:**
- Create: `label-2371/backend/package.json`
- Create: `label-2371/backend/Dockerfile`
- Create: `label-2371/backend/src/app.js`
- Create: `label-2371/backend/src/config/database.js`
- Create: `label-2371/backend/src/middleware/auth.js`

**Step 1: 创建 package.json**

```json
{
  "name": "waimai-backend",
  "version": "1.0.0",
  "description": "美团外卖类微信小程序后端",
  "main": "src/app.js",
  "scripts": {
    "start": "node src/app.js",
    "dev": "nodemon src/app.js",
    "seed": "node src/seed/seed.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mysql2": "^3.6.0",
    "sequelize": "^6.33.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "cors": "^2.8.5",
    "morgan": "^1.10.0"
  }
}
```

**Step 2: 创建 Dockerfile**

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY src/ ./src/
EXPOSE 8000
CMD ["node", "src/app.js"]
```

**Step 3: 创建 database.js**

```javascript
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'waimai_db',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || 'root123456',
  {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    dialect: 'mysql',
    timezone: '+08:00',
    logging: false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

module.exports = sequelize;
```

**Step 4: 创建 auth.js 中间件**

```javascript
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'waimai_jwt_secret_2026';

const auth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ code: 401, message: '未提供认证令牌', data: null });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ code: 401, message: '认证令牌无效或已过期', data: null });
  }
};

module.exports = auth;
```

**Step 5: 创建 app.js（Express入口）**

先写框架，路由待后续任务添加：

```javascript
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { sequelize } = require('./models');

const authRoutes = require('./routes/auth');
const shopRoutes = require('./routes/shops');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());
app.use(morgan('combined'));

app.use('/api/auth', authRoutes);
app.use('/api/shops', shopRoutes);
app.use('/api/categories', require('./routes/shops'));  // 复用shops路由中的categories
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

app.get('/api/health', (req, res) => {
  res.json({ code: 200, message: 'ok', data: null });
});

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
```

> **注意：** app.js 中引用的 models、routes 在后续 Task 中创建。此步可先创建文件，后续补全依赖后一起验证。

**Step 6: Commit**

```bash
git add backend/
git commit -m "feat: 后端基础框架（Express + Sequelize + JWT）"
```

---

## Task 3: 数据库模型（全部9个）

**Files:**
- Create: `label-2371/backend/src/models/User.js`
- Create: `label-2371/backend/src/models/Category.js`
- Create: `label-2371/backend/src/models/Shop.js`
- Create: `label-2371/backend/src/models/MenuCategory.js`
- Create: `label-2371/backend/src/models/MenuItem.js`
- Create: `label-2371/backend/src/models/Cart.js`
- Create: `label-2371/backend/src/models/CartItem.js`
- Create: `label-2371/backend/src/models/Order.js`
- Create: `label-2371/backend/src/models/OrderItem.js`
- Create: `label-2371/backend/src/models/index.js`

**Step 1: 创建 User.js**

```javascript
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  username: { type: DataTypes.STRING(50), unique: true, allowNull: false },
  password: { type: DataTypes.STRING(255), allowNull: false },
  nickname: { type: DataTypes.STRING(50), defaultValue: '' },
  phone: { type: DataTypes.STRING(20), defaultValue: '' },
  avatar: { type: DataTypes.STRING(255), defaultValue: '' },
  address: { type: DataTypes.STRING(255), defaultValue: '' }
}, {
  tableName: 'users',
  timestamps: true,
  underscored: true
});

module.exports = User;
```

**Step 2: 创建 Category.js**

```javascript
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Category = sequelize.define('Category', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(50), allowNull: false },
  icon: { type: DataTypes.STRING(255), defaultValue: '' },
  sort_order: { type: DataTypes.INTEGER, defaultValue: 0 }
}, {
  tableName: 'categories',
  timestamps: false
});

module.exports = Category;
```

**Step 3: 创建 Shop.js**

```javascript
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Shop = sequelize.define('Shop', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  image: { type: DataTypes.STRING(255), defaultValue: '' },
  category_id: { type: DataTypes.INTEGER, allowNull: false },
  rating: { type: DataTypes.DECIMAL(2, 1), defaultValue: 5.0 },
  monthly_sales: { type: DataTypes.INTEGER, defaultValue: 0 },
  delivery_fee: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  min_price: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  delivery_time: { type: DataTypes.INTEGER, defaultValue: 30 },
  address: { type: DataTypes.STRING(255), defaultValue: '' },
  phone: { type: DataTypes.STRING(20), defaultValue: '' },
  status: { type: DataTypes.TINYINT, defaultValue: 1 }
}, {
  tableName: 'shops',
  timestamps: true,
  underscored: true
});

module.exports = Shop;
```

**Step 4: 创建 MenuCategory.js**

```javascript
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MenuCategory = sequelize.define('MenuCategory', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  shop_id: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING(50), allowNull: false },
  sort_order: { type: DataTypes.INTEGER, defaultValue: 0 }
}, {
  tableName: 'menu_categories',
  timestamps: false
});

module.exports = MenuCategory;
```

**Step 5: 创建 MenuItem.js**

```javascript
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MenuItem = sequelize.define('MenuItem', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  shop_id: { type: DataTypes.INTEGER, allowNull: false },
  menu_category_id: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING(100), allowNull: false },
  image: { type: DataTypes.STRING(255), defaultValue: '' },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  description: { type: DataTypes.STRING(500), defaultValue: '' },
  monthly_sales: { type: DataTypes.INTEGER, defaultValue: 0 },
  status: { type: DataTypes.TINYINT, defaultValue: 1 }
}, {
  tableName: 'menu_items',
  timestamps: true,
  underscored: true
});

module.exports = MenuItem;
```

**Step 6: 创建 Cart.js**

```javascript
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Cart = sequelize.define('Cart', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, unique: true, allowNull: false },
  shop_id: { type: DataTypes.INTEGER, allowNull: true }
}, {
  tableName: 'carts',
  timestamps: true,
  underscored: true
});

module.exports = Cart;
```

**Step 7: 创建 CartItem.js**

```javascript
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CartItem = sequelize.define('CartItem', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  cart_id: { type: DataTypes.INTEGER, allowNull: false },
  menu_item_id: { type: DataTypes.INTEGER, allowNull: false },
  quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 }
}, {
  tableName: 'cart_items',
  timestamps: true,
  underscored: true
});

module.exports = CartItem;
```

**Step 8: 创建 Order.js**

```javascript
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('Order', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  order_no: { type: DataTypes.STRING(32), unique: true, allowNull: false },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  shop_id: { type: DataTypes.INTEGER, allowNull: false },
  total_price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  delivery_fee: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  actual_price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  address: { type: DataTypes.STRING(255), allowNull: false },
  phone: { type: DataTypes.STRING(20), allowNull: false },
  remark: { type: DataTypes.STRING(255), defaultValue: '' },
  status: {
    type: DataTypes.ENUM('pending', 'paid', 'preparing', 'delivering', 'completed', 'cancelled'),
    allowNull: false,
    defaultValue: 'pending'
  }
}, {
  tableName: 'orders',
  timestamps: true,
  underscored: true
});

module.exports = Order;
```

**Step 9: 创建 OrderItem.js**

```javascript
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const OrderItem = sequelize.define('OrderItem', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  order_id: { type: DataTypes.INTEGER, allowNull: false },
  menu_item_id: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING(100), allowNull: false },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  quantity: { type: DataTypes.INTEGER, allowNull: false },
  subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false }
}, {
  tableName: 'order_items',
  timestamps: false
});

module.exports = OrderItem;
```

**Step 10: 创建 models/index.js（关联关系）**

```javascript
const sequelize = require('../config/database');
const User = require('./User');
const Category = require('./Category');
const Shop = require('./Shop');
const MenuCategory = require('./MenuCategory');
const MenuItem = require('./MenuItem');
const Cart = require('./Cart');
const CartItem = require('./CartItem');
const Order = require('./Order');
const OrderItem = require('./OrderItem');

// 商家分类
Shop.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });
Category.hasMany(Shop, { foreignKey: 'category_id' });

// 菜品分类
MenuCategory.belongsTo(Shop, { foreignKey: 'shop_id', as: 'shop' });
Shop.hasMany(MenuCategory, { foreignKey: 'shop_id', as: 'menuCategories' });

// 菜品
MenuItem.belongsTo(Shop, { foreignKey: 'shop_id', as: 'shop' });
MenuItem.belongsTo(MenuCategory, { foreignKey: 'menu_category_id', as: 'menuCategory' });
Shop.hasMany(MenuItem, { foreignKey: 'shop_id', as: 'menuItems' });
MenuCategory.hasMany(MenuItem, { foreignKey: 'menu_category_id', as: 'items' });

// 购物车
Cart.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Cart.belongsTo(Shop, { foreignKey: 'shop_id', as: 'shop' });
User.hasOne(Cart, { foreignKey: 'user_id' });

// 购物车明细
CartItem.belongsTo(Cart, { foreignKey: 'cart_id', as: 'cart' });
CartItem.belongsTo(MenuItem, { foreignKey: 'menu_item_id', as: 'menuItem' });
Cart.hasMany(CartItem, { foreignKey: 'cart_id', as: 'items' });

// 订单
Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Order.belongsTo(Shop, { foreignKey: 'shop_id', as: 'shop' });
User.hasMany(Order, { foreignKey: 'user_id' });

// 订单明细
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
OrderItem.belongsTo(MenuItem, { foreignKey: 'menu_item_id', as: 'menuItem' });
Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });

module.exports = {
  sequelize,
  User, Category, Shop, MenuCategory, MenuItem,
  Cart, CartItem, Order, OrderItem
};
```

**Step 11: Commit**

```bash
git add backend/src/models/
git commit -m "feat: 9个数据库模型及关联关系"
```

---

## Task 4: MySQL 初始化脚本

**Files:**
- Create: `label-2371/mysql/init.sql`

**Step 1: 创建 init.sql**

此文件被 docker-compose 挂载到 `/docker-entrypoint-initdb.d/`，MySQL 首次启动时自动执行。

包含内容：
- `CREATE DATABASE IF NOT EXISTS waimai_db`
- `USE waimai_db`
- 所有 9 张表的 CREATE TABLE 语句（与 Sequelize 模型字段一一对应）
- 字符集统一 `utf8mb4`

> **注意：** 由于我们使用 Sequelize sync() 自动建表 + seed.js 插入种子数据，init.sql 只需创建数据库即可。但为了保险（Docker 直接可用），init.sql 应包含完整建表 + 种子 INSERT 语句。

init.sql 要求：
1. 建库 + USE
2. 9张表的 CREATE TABLE（如果不存在则创建）
3. INSERT 种子数据：6个分类、4家商家、每家6-8道菜品（含菜品分类）、2个测试用户（密码用bcrypt hash，预计算: `123456` → `$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy`）

**Step 2: Commit**

```bash
git add mysql/
git commit -m "feat: MySQL初始化脚本（建表+种子数据）"
```

---

## Task 5: 后端路由 — 认证模块

**Files:**
- Create: `label-2371/backend/src/routes/auth.js`

**Step 1: 创建 auth.js 路由**

实现 4 个接口：
- `POST /api/auth/register` — 注册（用户名+密码必填，密码bcrypt加密，返回用户信息）
- `POST /api/auth/login` — 登录（验证密码，生成JWT token，7天有效期，返回token+userInfo）
- `GET /api/auth/profile` — 获取个人信息（需认证，排除password字段）
- `PUT /api/auth/profile` — 更新个人信息（需认证，支持nickname/phone/avatar/address）

响应格式统一：`{ code: 200, message: '...', data: {...} }`

参照 `label-345/backend/src/routes/auth.js` 的代码模式。

**Step 2: 验证**

```bash
# 启动服务后
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"123456"}'
# 期望: { code: 200, message: "注册成功", data: { id, username, nickname } }

curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"user1","password":"123456"}'
# 期望: { code: 200, data: { token: "...", userInfo: {...} } }
```

**Step 3: Commit**

```bash
git add backend/src/routes/auth.js
git commit -m "feat: 认证路由（注册/登录/个人信息）"
```

---

## Task 6: 后端路由 — 商家与分类模块

**Files:**
- Create: `label-2371/backend/src/routes/shops.js`

**Step 1: 创建 shops.js 路由**

实现 3 个接口：
- `GET /api/categories` — 获取所有商家分类，按 sort_order 排序
- `GET /api/shops` — 商家列表，支持查询参数：
  - `page`（默认1）、`limit`（默认10）
  - `keyword`（商家名称模糊搜索，Sequelize Op.like）
  - `category_id`（分类筛选）
  - `sort`（排序：default/sales/rating/delivery_fee）
  - 只返回 status=1 的营业商家
  - 返回格式：`{ list, total, page, limit }`
  - include Category 关联
- `GET /api/shops/:id` — 商家详情，include Category

**注意：** categories 路由也写在 shops.js 中。app.js 中需要额外挂载：
```javascript
// 在 app.js 中，shops路由需要处理 /api/categories 和 /api/shops 两个前缀
// 方式一：单独导出 categoryRouter
// 方式二：在 shops.js 中用两个 router
```

推荐方式：在 shops.js 中 export 两个东西 `{ shopRouter, categoryRouter }`，app.js 分别挂载。

或者更简单：直接在 app.js 中单独写一个 categories 路由文件。考虑到代码简洁，categories 放在 shops.js 同一个 router 中，app.js 通过 `/api` 前缀挂载。

**最终方案：** shops.js 导出一个 router，包含：
- `GET /categories` — 分类列表
- `GET /` — 商家列表
- `GET /:id` — 商家详情
- `GET /:shopId/menu` — 商家菜单（在Task 7中添加）
- `GET /:shopId/menu/:itemId` — 菜品详情（在Task 7中添加）

app.js 中挂载为 `/api/shops`，然后额外挂载 categories：

```javascript
const shopRoutes = require('./routes/shops');
app.use('/api/shops', shopRoutes);
app.use('/api/categories', (req, res, next) => {
  // 转发到 shops 路由的 /categories 处理
});
```

更简单方案：独立 categories 路由。在 shops.js 中只处理 shops，在 app.js 中直接内联写 categories：

```javascript
app.get('/api/categories', async (req, res) => { ... });
```

**最简方案（推荐）：** 把 categories 接口直接写在 shops.js router 里，app.js 同时挂载到两个路径：

```javascript
// app.js
app.use('/api/shops', shopRoutes);
// 独立处理 categories
app.get('/api/categories', async (req, res) => {
  const { Category } = require('./models');
  const categories = await Category.findAll({ order: [['sort_order', 'ASC']] });
  res.json({ code: 200, message: '获取成功', data: categories });
});
```

**Step 2: 更新 app.js — 添加 categories 路由**

在 app.js 路由部分添加 `/api/categories` 直接处理。

**Step 3: 验证**

```bash
curl http://localhost:8000/api/categories
# 期望: { code: 200, data: [{ id:1, name:"美食", ... }, ...] }

curl "http://localhost:8000/api/shops?page=1&limit=10"
# 期望: { code: 200, data: { list: [...], total: 4, page: 1, limit: 10 } }

curl http://localhost:8000/api/shops/1
# 期望: { code: 200, data: { id:1, name:"好味餐厅", category: {...}, ... } }
```

**Step 4: Commit**

```bash
git add backend/src/routes/shops.js backend/src/app.js
git commit -m "feat: 商家列表/详情/分类接口"
```

---

## Task 7: 后端路由 — 菜单模块

**Files:**
- Modify: `label-2371/backend/src/routes/shops.js` — 添加菜单相关路由

**Step 1: 在 shops.js 中添加菜单路由**

- `GET /:shopId/menu` — 获取商家菜单
  - 查询该商家的所有 MenuCategory，每个分类 include 其下的 MenuItem（status=1）
  - MenuCategory 按 sort_order 排序，MenuItem 按 monthly_sales DESC 排序
  - 返回格式：`{ shop: {...}, menu: [{ id, name, items: [{...}] }] }`
- `GET /:shopId/menu/:itemId` — 获取菜品详情
  - 返回单个 MenuItem 信息

**Step 2: 验证**

```bash
curl http://localhost:8000/api/shops/1/menu
# 期望: { code: 200, data: { shop: {...}, menu: [{ id, name, items: [...] }] } }

curl http://localhost:8000/api/shops/1/menu/1
# 期望: { code: 200, data: { id:1, name:"宫保鸡丁", price: 28, ... } }
```

**Step 3: Commit**

```bash
git add backend/src/routes/shops.js
git commit -m "feat: 商家菜单和菜品详情接口"
```

---

## Task 8: 后端路由 — 购物车模块

**Files:**
- Create: `label-2371/backend/src/routes/cart.js`

**Step 1: 创建 cart.js 路由**

所有接口需认证（使用 auth 中间件）。

- `GET /` — 获取购物车
  - 根据 req.userId 查找 Cart（findOrCreate）
  - include CartItem → MenuItem
  - 返回 items 数组和总价
- `POST /add` — 添加菜品
  - 请求体：`{ shop_id, menu_item_id, quantity }`
  - 如果购物车已有不同 shop_id 的商品，先清空购物车（切换商家）
  - 如果该菜品已在购物车中，累加数量
  - 否则创建新的 CartItem
- `PUT /update` — 更新数量
  - 请求体：`{ cart_item_id, quantity }`
  - quantity <= 0 时删除该项
- `DELETE /remove/:itemId` — 移除单个菜品
  - 删除对应 CartItem
- `DELETE /clear` — 清空购物车
  - 删除该用户购物车中所有 CartItem，重置 shop_id 为 null

**Step 2: 验证**

```bash
TOKEN="<登录获取的token>"

# 添加菜品
curl -X POST http://localhost:8000/api/cart/add \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"shop_id":1,"menu_item_id":1,"quantity":2}'

# 获取购物车
curl http://localhost:8000/api/cart \
  -H "Authorization: Bearer $TOKEN"

# 更新数量
curl -X PUT http://localhost:8000/api/cart/update \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"cart_item_id":1,"quantity":3}'

# 清空购物车
curl -X DELETE http://localhost:8000/api/cart/clear \
  -H "Authorization: Bearer $TOKEN"
```

**Step 3: Commit**

```bash
git add backend/src/routes/cart.js
git commit -m "feat: 购物车接口（增删改查清空）"
```

---

## Task 9: 后端路由 — 订单模块

**Files:**
- Create: `label-2371/backend/src/routes/orders.js`

**Step 1: 创建 orders.js 路由**

所有接口需认证。

- `POST /` — 创建订单
  - 请求体：`{ shop_id, address, phone, remark }`
  - 从购物车读取该 shop_id 的所有 CartItem
  - 购物车为空则报错
  - 生成 order_no：`WM` + 时间戳 + 4位随机数
  - 计算 total_price（各菜品 price * quantity 求和）
  - 从 Shop 获取 delivery_fee
  - actual_price = total_price + delivery_fee
  - 创建 Order + 批量创建 OrderItem（快照菜品名称和单价）
  - 清空购物车
  - 返回订单信息
- `GET /` — 获取订单列表
  - 按 created_at DESC 排序
  - include Shop（名称、图片）
  - include OrderItem
  - 支持 status 筛选参数
- `GET /:id` — 获取订单详情
  - include Shop + OrderItem
  - 校验 user_id 归属
- `PUT /:id/cancel` — 取消订单
  - 只有 pending 状态可取消
  - 更新 status 为 cancelled
- `PUT /:id/pay` — 模拟支付
  - 只有 pending 状态可支付
  - 更新 status 为 paid

**Step 2: 验证**

```bash
# 先添加购物车，再创建订单
curl -X POST http://localhost:8000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"shop_id":1,"address":"学生宿舍3号楼301","phone":"13800138000","remark":"不要辣"}'
# 期望: { code: 200, data: { id, order_no, status: "pending", ... } }

curl http://localhost:8000/api/orders \
  -H "Authorization: Bearer $TOKEN"
# 期望: { code: 200, data: [{ id, order_no, shop: {...}, items: [...] }] }
```

**Step 3: Commit**

```bash
git add backend/src/routes/orders.js
git commit -m "feat: 订单接口（创建/列表/详情/取消/支付）"
```

---

## Task 10: 种子数据

**Files:**
- Create: `label-2371/backend/src/seed/seed.js`

**Step 1: 创建 seed.js**

插入以下数据：
1. **用户**（2个）：user1/123456、user2/123456，密码 bcrypt 加密
2. **商家分类**（6个）：美食、饮品、甜点、快餐、套餐、夜宵，附带 icon 路径和 sort_order
3. **商家**（4家）：
   - 好味餐厅（美食，4.8分，月售1234，配送费3，起送20，30分钟）
   - 快乐奶茶（饮品，4.6分，月售890，配送费5，起送15，25分钟）
   - 甜蜜烘焙（甜点，4.9分，月售567，配送费4，起送25，35分钟）
   - 闪电快餐（快餐，4.5分，月售2345，配送费2，起送15，20分钟）
4. **菜品分类**：每家商家 3-4 个分类（如热销、主食、小炒、饮品等）
5. **菜品**：每家商家 6-8 道菜品，分配到各分类中，包含名称、价格、描述、月销量

种子数据模式参照 `label-345/backend/src/seed/seed.js`：
- 先检查 `User.count() > 0` 则跳过
- 使用 `Model.bulkCreate([...])`

**Step 2: Commit**

```bash
git add backend/src/seed/seed.js
git commit -m "feat: 种子数据（用户、分类、商家、菜品）"
```

---

## Task 11: 后端最终整合 + app.js 修正

**Files:**
- Modify: `label-2371/backend/src/app.js` — 确保所有路由正确挂载

**Step 1: 修正 app.js**

确保 app.js 中路由挂载正确：

```javascript
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { sequelize, Category } = require('./models');

const authRoutes = require('./routes/auth');
const shopRoutes = require('./routes/shops');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');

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
```

**Step 2: Docker 构建验证**

```bash
cd label-2371
docker compose up -d --build
docker compose ps
# 期望：waimai-mysql 和 waimai-backend 均为 running

# 等待约 15 秒后验证
curl http://localhost:8000/api/health
# 期望: { code: 200, message: "ok" }

curl http://localhost:8000/api/categories
# 期望: 6 个分类

curl "http://localhost:8000/api/shops?page=1&limit=10"
# 期望: 4 家商家
```

**Step 3: Commit**

```bash
git add backend/src/app.js
git commit -m "feat: 后端整合完成，所有路由正确挂载"
```

---

## Task 12: 前端基础脚手架

**Files:**
- Create: `label-2371/frontend/app.js`
- Create: `label-2371/frontend/app.json`
- Create: `label-2371/frontend/app.wxss`
- Create: `label-2371/frontend/project.config.json`
- Create: `label-2371/frontend/sitemap.json`

**Step 1: 创建 app.js**

```javascript
App({
  globalData: {
    userInfo: null,
    token: '',
    baseUrl: 'http://localhost:8000'
  },
  onLaunch() {
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');
    if (token) {
      this.globalData.token = token;
      this.globalData.userInfo = userInfo;
    }
  }
});
```

**Step 2: 创建 app.json**

```json
{
  "pages": [
    "pages/index/index",
    "pages/order/list/list",
    "pages/mine/mine",
    "pages/login/login",
    "pages/register/register",
    "pages/shop/detail/detail",
    "pages/cart/cart",
    "pages/order/confirm/confirm",
    "pages/order/detail/detail"
  ],
  "window": {
    "navigationBarBackgroundColor": "#FF6B35",
    "navigationBarTitleText": "美味外卖",
    "navigationBarTextStyle": "white",
    "backgroundColor": "#F5F5F5"
  },
  "tabBar": {
    "color": "#999999",
    "selectedColor": "#FF6B35",
    "backgroundColor": "#ffffff",
    "borderStyle": "black",
    "list": [
      {
        "pagePath": "pages/index/index",
        "text": "首页",
        "iconPath": "images/tab-home.png",
        "selectedIconPath": "images/tab-home-active.png"
      },
      {
        "pagePath": "pages/order/list/list",
        "text": "订单",
        "iconPath": "images/tab-order.png",
        "selectedIconPath": "images/tab-order-active.png"
      },
      {
        "pagePath": "pages/mine/mine",
        "text": "我的",
        "iconPath": "images/tab-mine.png",
        "selectedIconPath": "images/tab-mine-active.png"
      }
    ]
  },
  "sitemapLocation": "sitemap.json"
}
```

主题色：`#FF6B35`（外卖橙色）

**Step 3: 创建 app.wxss**

全局样式，包含：
- 页面背景色 `#F5F5F5`
- 通用文字样式（`.text-title`, `.text-sub`, `.text-price`）
- 通用布局（`.flex-row`, `.flex-between`, `.flex-center`）
- 价格样式（橙色）
- 评分星星样式

**Step 4: 创建 project.config.json 和 sitemap.json**

标准配置文件。

**Step 5: Commit**

```bash
git add frontend/app.js frontend/app.json frontend/app.wxss frontend/project.config.json frontend/sitemap.json
git commit -m "feat: 前端小程序基础脚手架"
```

---

## Task 13: 前端工具库

**Files:**
- Create: `label-2371/frontend/utils/request.js`
- Create: `label-2371/frontend/utils/auth.js`
- Create: `label-2371/frontend/utils/util.js`

**Step 1: 创建 request.js**

参照 `label-345/frontend/utils/request.js` 模式：
- 封装 wx.request 为 Promise
- 自动附带 Authorization header
- 401 时自动清除 token 并跳转登录页
- 导出 get/post/put/del 方法

**Step 2: 创建 auth.js**

```javascript
const app = getApp();

module.exports = {
  isLoggedIn() {
    return !!app.globalData.token;
  },
  checkLogin() {
    if (!this.isLoggedIn()) {
      wx.navigateTo({ url: '/pages/login/login' });
      return false;
    }
    return true;
  },
  setLogin(token, userInfo) {
    app.globalData.token = token;
    app.globalData.userInfo = userInfo;
    wx.setStorageSync('token', token);
    wx.setStorageSync('userInfo', userInfo);
  },
  logout() {
    app.globalData.token = '';
    app.globalData.userInfo = null;
    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');
  }
};
```

**Step 3: 创建 util.js**

```javascript
// 格式化价格
const formatPrice = (price) => parseFloat(price).toFixed(2);

// 格式化时间
const formatTime = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const pad = (n) => n < 10 ? '0' + n : '' + n;

// 订单状态文字映射
const orderStatusMap = {
  pending: '待支付',
  paid: '已支付',
  preparing: '商家备餐',
  delivering: '配送中',
  completed: '已完成',
  cancelled: '已取消'
};

module.exports = { formatPrice, formatTime, orderStatusMap };
```

**Step 4: Commit**

```bash
git add frontend/utils/
git commit -m "feat: 前端工具库（请求封装、登录态、格式化）"
```

---

## Task 14: 前端组件

**Files:**
- Create: `label-2371/frontend/components/shop-card/shop-card.js`
- Create: `label-2371/frontend/components/shop-card/shop-card.json`
- Create: `label-2371/frontend/components/shop-card/shop-card.wxml`
- Create: `label-2371/frontend/components/shop-card/shop-card.wxss`
- Create: `label-2371/frontend/components/cart-bar/cart-bar.js`
- Create: `label-2371/frontend/components/cart-bar/cart-bar.json`
- Create: `label-2371/frontend/components/cart-bar/cart-bar.wxml`
- Create: `label-2371/frontend/components/cart-bar/cart-bar.wxss`

**Step 1: 创建 shop-card 组件**

商家卡片组件，属性：
- `shop`：商家对象 `{ id, name, image, rating, monthly_sales, delivery_fee, min_price, delivery_time }`

布局：左侧商家图片（正方形） + 右侧信息区（商家名+评分/月销+配送费/起送价+配送时间）
点击跳转商家详情页。

**Step 2: 创建 cart-bar 组件**

购物车底部栏组件，属性：
- `totalCount`：已选菜品总数
- `totalPrice`：合计金额
- `minPrice`：起送价

显示：购物车图标 + 已选数量气泡 + 合计金额 + 去结算按钮
结算按钮：总价 >= 起送价时可点击，否则显示"还差¥xx起送"

**Step 3: Commit**

```bash
git add frontend/components/
git commit -m "feat: 前端组件（商家卡片、购物车栏）"
```

---

## Task 15: 首页（商家列表）

**Files:**
- Create: `label-2371/frontend/pages/index/index.js`
- Create: `label-2371/frontend/pages/index/index.json`
- Create: `label-2371/frontend/pages/index/index.wxml`
- Create: `label-2371/frontend/pages/index/index.wxss`

**Step 1: 创建首页**

布局（经典美团风格）：
1. **顶部搜索栏** — 定位文字 + 搜索框（点击跳转搜索/或内联搜索）
2. **分类图标横向滚动** — scroll-view horizontal，6个分类图标，点击筛选
3. **商家列表** — 使用 shop-card 组件，纵向滚动，支持下拉刷新和上拉加载更多

数据加载：
- `onLoad`：调用 `/api/categories` 获取分类，调用 `/api/shops?page=1&limit=10` 获取商家列表
- 分类点击：设置 `activeCategoryId`，重新请求商家列表
- 搜索：输入关键词后请求 `/api/shops?keyword=xxx`
- 上拉加载：page+1，追加数据
- 下拉刷新：重置page=1，重新加载

**Step 2: Commit**

```bash
git add frontend/pages/index/
git commit -m "feat: 首页（搜索+分类+商家列表）"
```

---

## Task 16: 登录和注册页

**Files:**
- Create: `label-2371/frontend/pages/login/login.js`
- Create: `label-2371/frontend/pages/login/login.json`
- Create: `label-2371/frontend/pages/login/login.wxml`
- Create: `label-2371/frontend/pages/login/login.wxss`
- Create: `label-2371/frontend/pages/register/register.js`
- Create: `label-2371/frontend/pages/register/register.json`
- Create: `label-2371/frontend/pages/register/register.wxml`
- Create: `label-2371/frontend/pages/register/register.wxss`

**Step 1: 创建登录页**

- 顶部 Logo/标题
- 用户名输入框
- 密码输入框（type=password）
- 登录按钮（调用 `/api/auth/login`，成功后 setLogin 并 navigateBack）
- 底部"没有账号？去注册"链接

**Step 2: 创建注册页**

- 用户名、密码、确认密码输入框
- 注册按钮（调用 `/api/auth/register`，成功后跳转登录页）
- 底部"已有账号？去登录"链接

**Step 3: Commit**

```bash
git add frontend/pages/login/ frontend/pages/register/
git commit -m "feat: 登录和注册页"
```

---

## Task 17: 商家详情页（菜单浏览）

**Files:**
- Create: `label-2371/frontend/pages/shop/detail/detail.js`
- Create: `label-2371/frontend/pages/shop/detail/detail.json`
- Create: `label-2371/frontend/pages/shop/detail/detail.wxml`
- Create: `label-2371/frontend/pages/shop/detail/detail.wxss`

**Step 1: 创建商家详情页**

布局：
1. **顶部** — 商家头图/Banner + 商家信息（名称、评分、月销、起送价、配送费）
2. **中间** — 左右分栏：
   - 左侧：菜品分类列表（纵向，点击切换）
   - 右侧：当前分类下的菜品列表（图片、名称、月销、价格、加减按钮）
3. **底部** — cart-bar 组件

数据加载：
- `onLoad({ id })`：调用 `/api/shops/${id}/menu` 获取菜单数据
- 左侧分类点击：scroll-into-view 联动右侧滚动
- 加减按钮：本地维护 cartItems 状态（`{ menuItemId: quantity }`），实时更新 totalCount/totalPrice
- "去结算"按钮：
  - 检查登录态
  - 批量调用 `/api/cart/add`（或先 clear 再逐个 add）
  - 跳转到购物车页或确认订单页

**Step 2: Commit**

```bash
git add frontend/pages/shop/
git commit -m "feat: 商家详情页（分类+菜单+购物车）"
```

---

## Task 18: 购物车页

**Files:**
- Create: `label-2371/frontend/pages/cart/cart.js`
- Create: `label-2371/frontend/pages/cart/cart.json`
- Create: `label-2371/frontend/pages/cart/cart.wxml`
- Create: `label-2371/frontend/pages/cart/cart.wxss`

**Step 1: 创建购物车页**

布局：
1. 商家信息栏（名称）
2. 菜品列表（图片、名称、单价、数量加减、小计）
3. 底部：总价 + 配送费 + "去结算"按钮

数据加载：
- `onShow`：调用 `/api/cart` 获取购物车数据
- 数量加减：调用 `/api/cart/update`
- 删除：调用 `/api/cart/remove/:itemId`
- 清空：调用 `/api/cart/clear`
- 去结算：跳转 `/pages/order/confirm/confirm`

**Step 2: Commit**

```bash
git add frontend/pages/cart/
git commit -m "feat: 购物车页"
```

---

## Task 19: 订单页面（确认订单 + 订单列表 + 订单详情）

**Files:**
- Create: `label-2371/frontend/pages/order/confirm/confirm.js`
- Create: `label-2371/frontend/pages/order/confirm/confirm.json`
- Create: `label-2371/frontend/pages/order/confirm/confirm.wxml`
- Create: `label-2371/frontend/pages/order/confirm/confirm.wxss`
- Create: `label-2371/frontend/pages/order/list/list.js`
- Create: `label-2371/frontend/pages/order/list/list.json`
- Create: `label-2371/frontend/pages/order/list/list.wxml`
- Create: `label-2371/frontend/pages/order/list/list.wxss`
- Create: `label-2371/frontend/pages/order/detail/detail.js`
- Create: `label-2371/frontend/pages/order/detail/detail.json`
- Create: `label-2371/frontend/pages/order/detail/detail.wxml`
- Create: `label-2371/frontend/pages/order/detail/detail.wxss`

**Step 1: 创建确认订单页**

布局：
- 收货地址区（地址输入框 + 手机号输入框）
- 商家信息
- 菜品列表（只读）
- 备注输入框
- 底部：总价明细（菜品总价 + 配送费 = 实付金额）+ "提交订单"按钮

提交逻辑：
- 校验地址和手机号
- 调用 `/api/orders`
- 成功后跳转订单详情页

**Step 2: 创建订单列表页（TabBar页）**

布局：
- 顶部 Tab 切换：全部 / 待支付 / 已支付 / 已完成 / 已取消
- 订单卡片列表：商家名称 + 状态 + 菜品摘要 + 金额 + 操作按钮

数据加载：
- `onShow`：调用 `/api/orders`
- Tab 切换：传递 status 参数筛选
- 点击卡片跳转订单详情
- 待支付订单：显示"去支付"和"取消"按钮

**Step 3: 创建订单详情页**

布局：
- 订单状态大字
- 商家信息
- 菜品列表
- 价格明细
- 订单信息（订单号、下单时间、收货地址、联系电话、备注）
- 底部操作按钮（根据状态：取消/支付）

**Step 4: Commit**

```bash
git add frontend/pages/order/
git commit -m "feat: 订单三个页面（确认/列表/详情）"
```

---

## Task 20: 个人中心页

**Files:**
- Create: `label-2371/frontend/pages/mine/mine.js`
- Create: `label-2371/frontend/pages/mine/mine.json`
- Create: `label-2371/frontend/pages/mine/mine.wxml`
- Create: `label-2371/frontend/pages/mine/mine.wxss`

**Step 1: 创建个人中心页**

布局：
- 顶部用户信息区（头像 + 昵称）
  - 未登录显示"点击登录"
  - 已登录显示用户信息
- 功能列表：
  - 我的订单（跳转订单列表）
  - 收货地址
  - 关于我们
- 底部"退出登录"按钮（已登录时显示）

**Step 2: Commit**

```bash
git add frontend/pages/mine/
git commit -m "feat: 个人中心页"
```

---

## Task 21: 最终验证

**Step 1: Docker 构建和启动**

```bash
cd label-2371
docker compose down -v
docker compose up -d --build
docker compose ps
```

**Step 2: 后端 API 全流程验证**

```bash
# 1. 健康检查
curl http://localhost:8000/api/health

# 2. 登录
TOKEN=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"user1","password":"123456"}' | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['token'])")

# 3. 分类
curl http://localhost:8000/api/categories

# 4. 商家列表
curl "http://localhost:8000/api/shops?page=1&limit=10"

# 5. 商家菜单
curl http://localhost:8000/api/shops/1/menu

# 6. 添加购物车
curl -X POST http://localhost:8000/api/cart/add \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"shop_id":1,"menu_item_id":1,"quantity":2}'

# 7. 查看购物车
curl http://localhost:8000/api/cart \
  -H "Authorization: Bearer $TOKEN"

# 8. 创建订单
curl -X POST http://localhost:8000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"shop_id":1,"address":"学生宿舍3号楼301","phone":"13800138000","remark":"不要辣"}'

# 9. 查看订单
curl http://localhost:8000/api/orders \
  -H "Authorization: Bearer $TOKEN"
```

每个 curl 命令都应返回 `{ code: 200, ... }` 格式的成功响应。

**Step 3: 前端验证**

在微信开发者工具中导入 `frontend/` 目录，确认：
- 首页正常加载分类和商家列表
- 可以点击商家进入详情页查看菜单
- 购物车功能正常
- 下单流程完整
- 订单列表可查看

**Step 4: Commit**

```bash
git add -A
git commit -m "feat: 美团外卖微信小程序 MVP 完成"
```
