const { post } = require('../../utils/request');
const auth = require('../../utils/auth');

Page({
  data: {
    username: '',
    password: '',
    isRegister: false,
    loading: false
  },

  onUsernameInput(e) {
    this.setData({ username: e.detail.value });
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value });
  },

  toggleMode() {
    this.setData({ isRegister: !this.data.isRegister });
  },

  async onLogin() {
    const { username, password, isRegister } = this.data;

    if (!username || !password) {
      wx.showToast({ title: '请填写用户名和密码', icon: 'none' });
      return;
    }

    this.setData({ loading: true });

    try {
      let res;
      if (isRegister) {
        res = await post('/api/auth/register', { username, password });
        if (res.code === 200) {
          wx.showToast({ title: '注册成功，请登录', icon: 'success' });
          this.setData({ isRegister: false, loading: false });
          return;
        }
      } else {
        res = await post('/api/auth/login', { username, password });
        if (res.code === 200) {
          auth.setLogin(res.data.token, res.data.userInfo);
          wx.showToast({ title: '登录成功', icon: 'success' });
          setTimeout(() => {
            wx.reLaunch({ url: '/pages/index/index' });
          }, 500);
          return;
        }
      }
      wx.showToast({ title: res.message || '操作失败', icon: 'none' });
    } catch (e) {
      console.error('登录/注册失败', e);
      wx.showToast({ title: '网络错误，请重试', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  }
});
