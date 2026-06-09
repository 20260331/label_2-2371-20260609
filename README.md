# 美团外卖类微信小程序

仿美团外卖的微信小程序 MVP，采用前后端分离架构，实现外卖主页。

## 技术栈

| 层级 | 技术 |
|------|------|
| **前端** | 微信小程序原生（WXML + WXSS + JS） |
| **后端** | Node.js + Express + Sequelize |
| **数据库** | MySQL 8.0 |
| **容器化** | Docker + Docker Compose |
| **认证** | bcryptjs + jsonwebtoken |

## How to Run

```bash
cd label-2371
docker compose up -d
```

等待约 15 秒，MySQL 健康检查通过后后端自动启动。

## Services

| 服务 | 地址 | 说明 |
|------|------|------|
| 后端 API | http://localhost:8000 | Express RESTful API |
| MySQL | localhost:3306 | 数据库服务 |


## Verification

```bash
# 1. 健康检查
curl http://localhost:8000/api/health

# 2. 登录
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"user1","password":"123456"}'

# 3. 获取分类
curl http://localhost:8000/api/categories

## 前端运行

1. 下载并安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 打开开发者工具，导入 `frontend/` 目录
3. 确保后端服务已启动（`docker compose up -d`）
4. 在开发者工具中预览小程序
