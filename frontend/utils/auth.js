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
