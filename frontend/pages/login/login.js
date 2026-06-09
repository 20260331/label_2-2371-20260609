const { post } = require('../../utils/request');
const auth = require('../../utils/auth');

Page({
  data: {
    username: '',
    password: '',
    nickname: '',
    isRegister: false,
    loading: false
  },

  onUsernameInput(e) {
    this.setData({ username: e.detail.value });
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value });
  },

  onNicknameInput(e) {
    this.setData({ nickname: e.detail.value });
  },

  onSwitchMode() {
    this.setData({ isRegister: !this.data.isRegister });
  },

  async onLogin() {
    const { username, password, isRegister, nickname } = this.data;
    if (!username || !password) return;

    this.setData({ loading: true });

    try {
      const url = isRegister ? '/api/auth/register' : '/api/auth/login';
      const data = isRegister
        ? { username, password, nickname: nickname || username }
        : { username, password };

      const res = await post(url, data);

      if (res.code === 200) {
        if (isRegister) {
          this.setData({ isRegister: false, loading: false });
          wx.showToast({ title: '注册成功，请登录', icon: 'success' });
        } else {
          auth.setLogin(res.data.token, res.data.userInfo);
          wx.showToast({ title: '登录成功', icon: 'success' });
          setTimeout(() => {
            wx.navigateBack({ delta: 1, fail() { wx.switchTab({ url: '/pages/index/index' }); } });
          }, 500);
        }
      } else {
        wx.showToast({ title: res.message || '操作失败', icon: 'none' });
        this.setData({ loading: false });
      }
    } catch (e) {
      wx.showToast({ title: e.message || '网络错误', icon: 'none' });
      this.setData({ loading: false });
    }
  }
});
