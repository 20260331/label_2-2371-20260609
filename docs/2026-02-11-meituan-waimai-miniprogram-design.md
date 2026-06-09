# 美团外卖类微信小程序 — 技术设计文档

## 1. 项目概述

### 1.1 项目简介

仿美团外卖的微信小程序，采用前后端分离架构。实现外卖点餐核心流程：浏览商家、查看菜单、购物车管理、在线下单、订单管理。

### 1.2 技术栈

| 层级 | 技术 |
|------|------|
| **前端** | 微信小程序原生（WXML + WXSS + JS） |
| **后端** | Node.js + Express + Sequelize |
| **数据库** | MySQL 8.0 |
| **容器化** | Docker + Docker Compose |

### 1.3 服务端口

| 服务 | 容器端口 | 映射端口 | 说明 |
|------|----------|----------|------|
| 后端 API | 8000 | 8000 | Express RESTful API |
| MySQL | 3306 | 3306 | 数据库服务 |

---

## 2. 功能模块

### 2.1 MVP 核心模块（5个）

| 模块 | 说明 | 优先级 |
|------|------|--------|
| 商家列表 | 首页展示附近商家，支持分类筛选和搜索 | P0 |
| 菜单浏览 | 商家详情页，展示菜品分类和菜品列表 | P0 |
| 购物车 | 添加/修改/删除菜品，计算总价 | P0 |
| 下单 | 确认订单、选择配送地址、提交订单 | P0 |
| 订单管理 | 查看订单列表、订单详情、取消订单 | P0 |

### 2.2 辅助模块

| 模块 | 说明 | 优先级 |
|------|------|--------|
| 用户认证 | 注册、登录、获取个人信息 | P0 |
| 个人中心 | 用户信息展示、退出登录 | P1 |

---

## 3. 前端设计

### 3.1 页面结构

#### TabBar（底部导航栏，3个Tab）

| Tab | 页面 | 图标 | 说明 |
|-----|------|------|------|
| 首页 | pages/index/index | home | 商家列表主页 |
| 订单 | pages/order/list/list | order | 我的订单列表 |
| 我的 | pages/mine/mine | mine | 个人中心 |

#### 全部页面清单

| 页面路径 | 说明 | 类型 |
|----------|------|------|
| `pages/index/index` | 首页（商家列表） | TabBar |
| `pages/order/list/list` | 订单列表 | TabBar |
| `pages/mine/mine` | 个人中心 | TabBar |
| `pages/login/login` | 登录页 | 普通页 |
| `pages/register/register` | 注册页 | 普通页 |
| `pages/shop/detail/detail` | 商家详情（菜单浏览） | 普通页 |
| `pages/cart/cart` | 购物车 | 普通页 |
| `pages/order/confirm/confirm` | 确认订单 | 普通页 |
| `pages/order/detail/detail` | 订单详情 | 普通页 |

### 3.2 首页设计（经典美团风格）

```
┌─────────────────────────────────┐
│  📍 当前位置            🔍 搜索  │  ← 顶部栏：定位 + 搜索入口
├─────────────────────────────────┤
│  🍜  🥤  🍰  🍔  🍱  ➡️       │  ← 横向分类图标（可滑动）
│  美食 饮品 甜点 快餐 套餐 更多   │
├─────────────────────────────────┤
│  ┌─────────────────────────┐    │
│  │ [商家图片]              │    │  ← 商家卡片
│  │ 好味餐厅     ⭐4.8      │    │     - 商家名称 + 评分
│  │ 月售1234  配送费¥3      │    │     - 月销量 + 配送费
│  │ 起送¥20  约30分钟       │    │     - 起送价 + 预计配送时间
│  └─────────────────────────┘    │
│  ┌─────────────────────────┐    │
│  │ [商家图片]              │    │
│  │ 快乐奶茶     ⭐4.6      │    │
│  │ 月售890   配送费¥5      │    │
│  │ 起送¥15  约25分钟       │    │
│  └─────────────────────────┘    │
│           ...                   │
├─────────────────────────────────┤
│  🏠首页    📋订单    👤我的     │  ← 底部TabBar
└─────────────────────────────────┘
```

### 3.3 商家详情页设计

```
┌─────────────────────────────────┐
│  ← 返回    好味餐厅             │  ← 导航栏
├─────────────────────────────────┤
│  [商家头图/Banner]              │
│  好味餐厅           ⭐4.8       │  ← 商家信息
│  月售1234  起送¥20  配送费¥3    │
├──────────┬──────────────────────┤
│  热销     │  宫保鸡丁    ¥28    │  ← 左侧分类 + 右侧菜品
│  米饭     │  [图片] 月售356     │
│  小炒     │  ──────────────     │
│  汤品     │  番茄炒蛋    ¥18    │
│  饮料     │  [图片] 月售220     │
│           │  ──────────────     │
│           │  红烧排骨    ¥35    │
│           │  [图片] 月售189     │
├───────────┴─────────────────────┤
│  🛒 购物车  已选3件   合计¥81   │  ← 底部购物车栏
│                     [去结算]    │
└─────────────────────────────────┘
```

### 3.4 前端目录结构

```
frontend/
├── app.js                    # 小程序入口
├── app.json                  # 全局配置（pages、tabBar、window）
├── app.wxss                  # 全局样式
├── project.config.json       # 项目配置
├── sitemap.json              # 站点地图
├── images/                   # 静态图片资源
│   ├── tab-home.png
│   ├── tab-home-active.png
│   ├── tab-order.png
│   ├── tab-order-active.png
│   ├── tab-mine.png
│   ├── tab-mine-active.png
│   └── category/             # 分类图标
├── utils/
│   ├── request.js            # 网络请求封装（baseURL、拦截器）
│   ├── auth.js               # 登录态管理（token存取）
│   └── util.js               # 工具函数
├── components/
│   ├── shop-card/            # 商家卡片组件
│   │   ├── shop-card.js
│   │   ├── shop-card.json
│   │   ├── shop-card.wxml
│   │   └── shop-card.wxss
│   └── cart-bar/             # 底部购物车栏组件
│       ├── cart-bar.js
│       ├── cart-bar.json
│       ├── cart-bar.wxml
│       └── cart-bar.wxss
├── pages/
│   ├── index/                # 首页（商家列表）
│   │   ├── index.js
│   │   ├── index.json
│   │   ├── index.wxml
│   │   └── index.wxss
│   ├── login/                # 登录
│   ├── register/             # 注册
│   ├── shop/
│   │   └── detail/           # 商家详情（菜单）
│   ├── cart/                 # 购物车
│   ├── order/
│   │   ├── list/             # 订单列表
│   │   ├── confirm/          # 确认订单
│   │   └── detail/           # 订单详情
│   └── mine/                 # 个人中心
```

---

## 4. 后端设计

### 4.1 项目结构

```
backend/
├── Dockerfile
├── package.json
├── src/
│   ├── app.js                # Express 入口，中间件注册、路由挂载
│   ├── config/
│   │   └── database.js       # Sequelize 数据库连接配置
│   ├── middleware/
│   │   └── auth.js           # JWT 认证中间件
│   ├── models/
│   │   ├── index.js          # 模型注册与关联
│   │   ├── User.js           # 用户模型
│   │   ├── Shop.js           # 商家模型
│   │   ├── Category.js       # 商家分类模型
│   │   ├── MenuCategory.js   # 菜品分类模型
│   │   ├── MenuItem.js       # 菜品模型
│   │   ├── Cart.js           # 购物车模型
│   │   ├── CartItem.js       # 购物车明细模型
│   │   ├── Order.js          # 订单模型
│   │   └── OrderItem.js      # 订单明细模型
│   ├── routes/
│   │   ├── auth.js           # 认证路由
│   │   ├── shops.js          # 商家路由
│   │   ├── menu.js           # 菜单路由
│   │   ├── cart.js           # 购物车路由
│   │   └── orders.js         # 订单路由
│   └── seed/
│       └── seed.js           # 种子数据（初始化示例商家、菜品）
```

### 4.2 API 接口设计

#### 4.2.1 认证模块

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/auth/register` | 用户注册 | 否 |
| POST | `/api/auth/login` | 用户登录 | 否 |
| GET | `/api/auth/profile` | 获取用户信息 | 是 |
| PUT | `/api/auth/profile` | 更新用户信息 | 是 |

#### 4.2.2 商家模块

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/shops` | 商家列表（支持分页、搜索、分类筛选） | 否 |
| GET | `/api/shops/:id` | 商家详情 | 否 |
| GET | `/api/categories` | 获取商家分类列表 | 否 |

**商家列表查询参数：**

| 参数 | 类型 | 说明 |
|------|------|------|
| page | number | 页码，默认1 |
| limit | number | 每页数量，默认10 |
| keyword | string | 搜索关键词（商家名称模糊匹配） |
| category_id | number | 分类筛选 |
| sort | string | 排序方式：default/sales/rating/delivery_fee |

#### 4.2.3 菜单模块

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/shops/:shopId/menu` | 获取商家菜单（含菜品分类） | 否 |
| GET | `/api/shops/:shopId/menu/:itemId` | 菜品详情 | 否 |

#### 4.2.4 购物车模块

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/cart` | 获取购物车 | 是 |
| POST | `/api/cart/add` | 添加菜品到购物车 | 是 |
| PUT | `/api/cart/update` | 更新购物车菜品数量 | 是 |
| DELETE | `/api/cart/remove/:itemId` | 移除购物车菜品 | 是 |
| DELETE | `/api/cart/clear` | 清空购物车 | 是 |

**添加购物车请求体：**

```json
{
  "shop_id": 1,
  "menu_item_id": 5,
  "quantity": 2
}
```

#### 4.2.5 订单模块

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/orders` | 创建订单（从购物车生成） | 是 |
| GET | `/api/orders` | 获取订单列表 | 是 |
| GET | `/api/orders/:id` | 获取订单详情 | 是 |
| PUT | `/api/orders/:id/cancel` | 取消订单 | 是 |
| PUT | `/api/orders/:id/pay` | 模拟支付订单 | 是 |

**创建订单请求体：**

```json
{
  "shop_id": 1,
  "address": "学生宿舍3号楼301",
  "phone": "13800138000",
  "remark": "不要辣"
}
```

**订单状态流转：**

```
pending（待支付）→ paid（已支付）→ preparing（商家备餐）→ delivering（配送中）→ completed（已完成）
                                                                                    ↗
pending（待支付）→ cancelled（已取消）
```

---

## 5. 数据库设计

### 5.1 ER 关系概览

```
User 1───N Order
User 1───1 Cart 1───N CartItem N───1 MenuItem
Shop 1───N MenuCategory 1───N MenuItem
Shop 1───N Order 1───N OrderItem N───1 MenuItem
Category 1───N Shop
```

### 5.2 数据表结构

#### users — 用户表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 用户ID |
| username | VARCHAR(50) | UNIQUE, NOT NULL | 用户名 |
| password | VARCHAR(255) | NOT NULL | 密码（bcrypt加密） |
| nickname | VARCHAR(50) | | 昵称 |
| phone | VARCHAR(20) | | 手机号 |
| avatar | VARCHAR(255) | | 头像URL |
| address | VARCHAR(255) | | 默认收货地址 |
| created_at | DATETIME | | 创建时间 |
| updated_at | DATETIME | | 更新时间 |

#### categories — 商家分类表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 分类ID |
| name | VARCHAR(50) | NOT NULL | 分类名称（美食、饮品、甜点等） |
| icon | VARCHAR(255) | | 分类图标URL |
| sort_order | INT | DEFAULT 0 | 排序权重 |

#### shops — 商家表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 商家ID |
| name | VARCHAR(100) | NOT NULL | 商家名称 |
| image | VARCHAR(255) | | 商家图片 |
| category_id | INT | FK → categories.id | 所属分类 |
| rating | DECIMAL(2,1) | DEFAULT 5.0 | 评分 |
| monthly_sales | INT | DEFAULT 0 | 月销量 |
| delivery_fee | DECIMAL(10,2) | DEFAULT 0 | 配送费 |
| min_price | DECIMAL(10,2) | DEFAULT 0 | 起送价 |
| delivery_time | INT | DEFAULT 30 | 预计配送时间（分钟） |
| address | VARCHAR(255) | | 商家地址 |
| phone | VARCHAR(20) | | 商家电话 |
| status | TINYINT | DEFAULT 1 | 营业状态：1营业 0休息 |
| created_at | DATETIME | | 创建时间 |
| updated_at | DATETIME | | 更新时间 |

#### menu_categories — 菜品分类表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 分类ID |
| shop_id | INT | FK → shops.id | 所属商家 |
| name | VARCHAR(50) | NOT NULL | 分类名称（热销、主食、小炒等） |
| sort_order | INT | DEFAULT 0 | 排序权重 |

#### menu_items — 菜品表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 菜品ID |
| shop_id | INT | FK → shops.id | 所属商家 |
| menu_category_id | INT | FK → menu_categories.id | 所属菜品分类 |
| name | VARCHAR(100) | NOT NULL | 菜品名称 |
| image | VARCHAR(255) | | 菜品图片 |
| price | DECIMAL(10,2) | NOT NULL | 价格 |
| description | VARCHAR(500) | | 菜品描述 |
| monthly_sales | INT | DEFAULT 0 | 月销量 |
| status | TINYINT | DEFAULT 1 | 上架状态：1上架 0下架 |
| created_at | DATETIME | | 创建时间 |
| updated_at | DATETIME | | 更新时间 |

#### carts — 购物车表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 购物车ID |
| user_id | INT | FK → users.id, UNIQUE | 用户ID（一人一车） |
| shop_id | INT | FK → shops.id | 当前商家（切换商家时清空） |
| created_at | DATETIME | | 创建时间 |
| updated_at | DATETIME | | 更新时间 |

#### cart_items — 购物车明细表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 明细ID |
| cart_id | INT | FK → carts.id | 所属购物车 |
| menu_item_id | INT | FK → menu_items.id | 菜品ID |
| quantity | INT | NOT NULL, DEFAULT 1 | 数量 |
| created_at | DATETIME | | 创建时间 |
| updated_at | DATETIME | | 更新时间 |

#### orders — 订单表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 订单ID |
| order_no | VARCHAR(32) | UNIQUE, NOT NULL | 订单编号 |
| user_id | INT | FK → users.id | 用户ID |
| shop_id | INT | FK → shops.id | 商家ID |
| total_price | DECIMAL(10,2) | NOT NULL | 菜品总价 |
| delivery_fee | DECIMAL(10,2) | DEFAULT 0 | 配送费 |
| actual_price | DECIMAL(10,2) | NOT NULL | 实付金额 |
| address | VARCHAR(255) | NOT NULL | 收货地址 |
| phone | VARCHAR(20) | NOT NULL | 联系电话 |
| remark | VARCHAR(255) | | 备注 |
| status | ENUM | NOT NULL, DEFAULT 'pending' | 订单状态 |
| created_at | DATETIME | | 创建时间 |
| updated_at | DATETIME | | 更新时间 |

**status 枚举值：** `pending`, `paid`, `preparing`, `delivering`, `completed`, `cancelled`

#### order_items — 订单明细表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 明细ID |
| order_id | INT | FK → orders.id | 所属订单 |
| menu_item_id | INT | FK → menu_items.id | 菜品ID |
| name | VARCHAR(100) | NOT NULL | 菜品名称（冗余快照） |
| price | DECIMAL(10,2) | NOT NULL | 下单时单价（冗余快照） |
| quantity | INT | NOT NULL | 数量 |
| subtotal | DECIMAL(10,2) | NOT NULL | 小计 |

### 5.3 MySQL 初始化脚本位置

```
mysql/
└── init.sql    # 建表语句 + 种子数据（示例商家、菜品）
```

---

## 6. Docker 部署

### 6.1 docker-compose.yml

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
    command: >
      --default-authentication-plugin=mysql_native_password
      --character-set-server=utf8mb4
      --collation-server=utf8mb4_unicode_ci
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

### 6.2 Backend Dockerfile

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY src/ ./src/
EXPOSE 8000
CMD ["node", "src/app.js"]
```

---

## 7. 种子数据

系统初始化时自动填充以下示例数据：

### 7.1 商家分类（6个）

| 名称 | 图标 |
|------|------|
| 美食 | category/meishi.png |
| 饮品 | category/yinpin.png |
| 甜点 | category/tiandian.png |
| 快餐 | category/kuaican.png |
| 套餐 | category/taocan.png |
| 夜宵 | category/yexiao.png |

### 7.2 示例商家（4家）

| 商家 | 分类 | 评分 | 月销 | 配送费 | 起送价 |
|------|------|------|------|--------|--------|
| 好味餐厅 | 美食 | 4.8 | 1234 | ¥3 | ¥20 |
| 快乐奶茶 | 饮品 | 4.6 | 890 | ¥5 | ¥15 |
| 甜蜜烘焙 | 甜点 | 4.9 | 567 | ¥4 | ¥25 |
| 闪电快餐 | 快餐 | 4.5 | 2345 | ¥2 | ¥15 |

### 7.3 每家商家 6-8 道示例菜品

### 7.4 测试账号

| 用户名 | 密码 | 说明 |
|--------|------|------|
| user1 | 123456 | 普通用户 |
| user2 | 123456 | 普通用户 |

---

## 8. 项目目录总览

```
label-2371/
├── docker-compose.yml
├── .dockerignore
├── .gitignore
├── README.md
├── docs/
│   └── 2026-02-11-meituan-waimai-miniprogram-design.md   # 本文档
├── mysql/
│   └── init.sql              # 数据库初始化脚本
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── config/
│       │   └── database.js
│       ├── middleware/
│       │   └── auth.js
│       ├── models/
│       │   ├── index.js
│       │   ├── User.js
│       │   ├── Shop.js
│       │   ├── Category.js
│       │   ├── MenuCategory.js
│       │   ├── MenuItem.js
│       │   ├── Cart.js
│       │   ├── CartItem.js
│       │   ├── Order.js
│       │   └── OrderItem.js
│       ├── routes/
│       │   ├── auth.js
│       │   ├── shops.js
│       │   ├── menu.js
│       │   ├── cart.js
│       │   └── orders.js
│       └── seed/
│           └── seed.js
└── frontend/
    ├── app.js
    ├── app.json
    ├── app.wxss
    ├── project.config.json
    ├── sitemap.json
    ├── images/
    ├── utils/
    │   ├── request.js
    │   ├── auth.js
    │   └── util.js
    ├── components/
    │   ├── shop-card/
    │   └── cart-bar/
    └── pages/
        ├── index/
        ├── login/
        ├── register/
        ├── shop/detail/
        ├── cart/
        ├── order/list/
        ├── order/confirm/
        ├── order/detail/
        └── mine/
```

---

## 9. 启动与验证

### 9.1 启动服务

```bash
cd label-2371
docker compose up -d
docker compose ps    # 确认所有服务 running
```

### 9.2 验证接口

```bash
# 1. 用户登录
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"user1","password":"123456"}'

# 2. 获取商家分类
curl http://localhost:8000/api/categories

# 3. 获取商家列表
curl "http://localhost:8000/api/shops?page=1&limit=10"

# 4. 获取商家菜单
curl http://localhost:8000/api/shops/1/menu

# 5. 添加购物车（需 token）
curl -X POST http://localhost:8000/api/cart/add \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"shop_id":1,"menu_item_id":1,"quantity":2}'

# 6. 创建订单（需 token）
curl -X POST http://localhost:8000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"shop_id":1,"address":"学生宿舍3号楼301","phone":"13800138000","remark":"不要辣"}'

# 7. 查看订单
curl http://localhost:8000/api/orders \
  -H "Authorization: Bearer <token>"
```

### 9.3 前端运行

1. 下载并安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 打开开发者工具，导入 `frontend/` 目录
3. 确保后端服务已启动（`docker compose up -d`）
4. 在开发者工具中预览小程序
