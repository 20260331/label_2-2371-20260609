const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const auth = require('../middleware/auth');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'waimai_jwt_secret_2026';

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { username, password, nickname } = req.body;

    if (!username || !password) {
      return res.status(400).json({ code: 400, message: '用户名和密码不能为空', data: null });
    }

    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.status(400).json({ code: 400, message: '用户名已存在', data: null });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      username,
      password: hashedPassword,
      nickname: nickname || username
    });

    res.json({
      code: 200,
      message: '注册成功',
      data: { id: user.id, username: user.username, nickname: user.nickname }
    });
  } catch (error) {
    console.error('注册失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ code: 400, message: '用户名和密码不能为空', data: null });
    }

    const user = await User.findOne({ where: { username } });
    if (!user) {
      return res.status(400).json({ code: 400, message: '用户名或密码错误', data: null });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ code: 400, message: '用户名或密码错误', data: null });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      code: 200,
      message: '登录成功',
      data: {
        token,
        userInfo: {
          id: user.id,
          username: user.username,
          nickname: user.nickname,
          phone: user.phone,
          avatar: user.avatar,
          address: user.address
        }
      }
    });
  } catch (error) {
    console.error('登录失败:', error.message);
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// GET /api/auth/profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.userId, {
      attributes: { exclude: ['password'] }
    });
    if (!user) {
      return res.status(404).json({ code: 404, message: '用户不存在', data: null });
    }
    res.json({ code: 200, message: '获取成功', data: user });
  } catch (error) {
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

// PUT /api/auth/profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { nickname, phone, avatar, address } = req.body;
    const user = await User.findByPk(req.userId);
    if (!user) {
      return res.status(404).json({ code: 404, message: '用户不存在', data: null });
    }

    const updateData = {};
    if (nickname !== undefined) updateData.nickname = nickname;
    if (phone !== undefined) updateData.phone = phone;
    if (avatar !== undefined) updateData.avatar = avatar;
    if (address !== undefined) updateData.address = address;

    await user.update(updateData);

    res.json({
      code: 200,
      message: '更新成功',
      data: {
        id: user.id, username: user.username, nickname: user.nickname,
        phone: user.phone, avatar: user.avatar, address: user.address
      }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: '服务器错误', data: null });
  }
});

module.exports = router;
