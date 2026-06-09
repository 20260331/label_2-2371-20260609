const app = getApp();

const clearLoginState = () => {
  app.globalData.token = '';
  app.globalData.userInfo = null;
  try {
    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');
  } catch (e) {
    console.error('清除登录态失败:', e);
  }
};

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
    try {
      wx.setStorageSync('token', token);
      wx.setStorageSync('userInfo', userInfo);
    } catch (e) {
      console.error('保存登录态失败:', e);
    }
  },

  logout(redirect = false) {
    clearLoginState();
    if (redirect) {
      wx.navigateTo({ url: '/pages/login/login' });
    }
  },

  getUserInfo() {
    return app.globalData.userInfo || null;
  },

  getToken() {
    return app.globalData.token || '';
  },

  clearLoginState
};
