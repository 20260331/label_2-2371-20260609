const app = getApp();
const { post } = require('../../utils/request.js');
const auth = require('../../utils/auth.js');

Page({
  data: {
    username: '',
    password: '',
    canLogin: false,
    loading: false
  },

  onUsernameInput(e) {
    const username = e.detail.value;
    this.setData({
      username,
      canLogin: username && this.data.password
    });
  },

  onPasswordInput(e) {
    const password = e.detail.value;
    this.setData({
      password,
      canLogin: this.data.username && password
    });
  },

  onLogin() {
    if (!this.data.canLogin || this.data.loading) {
      return;
    }

    this.setData({ loading: true });

    post('/api/auth/login', {
      username: this.data.username,
      password: this.data.password
    }).then(res => {
      if (res.code === 200 && res.data) {
        auth.setLogin(res.data.token, res.data.userInfo);
        wx.showToast({
          title: '登录成功',
          icon: 'success',
          duration: 1500
        });
        setTimeout(() => {
          wx.reLaunch({ url: '/pages/index/index' });
        }, 1500);
      } else {
        wx.showToast({
          title: res.message || '登录失败',
          icon: 'none'
        });
      }
    }).catch(err => {
      wx.showToast({
        title: err.message || '登录失败',
        icon: 'none'
      });
    }).finally(() => {
      this.setData({ loading: false });
    });
  }
});
