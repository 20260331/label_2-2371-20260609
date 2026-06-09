const { post } = require('../../utils/request');
const { setLogin } = require('../../utils/auth');

Page({
  data: {
    username: '',
    password: '',
    submitting: false
  },

  onUsernameInput(e) {
    this.setData({ username: e.detail.value });
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value });
  },

  async onLogin() {
    const { username, password, submitting } = this.data;
    if (submitting) return;

    if (!username || !password) {
      wx.showToast({ title: '请输入用户名和密码', icon: 'none' });
      return;
    }

    this.setData({ submitting: true });
    try {
      const res = await post('/api/auth/login', { username, password });
      if (res.code === 200) {
        setLogin(res.data.token, res.data.userInfo);
        wx.showToast({ title: '登录成功', icon: 'success' });
        setTimeout(() => {
          wx.reLaunch({ url: '/pages/index/index' });
        }, 500);
      } else {
        wx.showToast({ title: res.message || '登录失败', icon: 'none' });
      }
    } catch (e) {
      wx.showToast({ title: '登录失败', icon: 'none' });
    } finally {
      this.setData({ submitting: false });
    }
  }
});
