const app = getApp();
const auth = require('./auth.js');

let isRedirecting = false;

const handleUnauthorized = () => {
  if (isRedirecting) {
    return;
  }
  isRedirecting = true;

  auth.clearLoginState();

  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1];
  if (currentPage && currentPage.route === 'pages/login/login') {
    isRedirecting = false;
    return;
  }

  wx.navigateTo({
    url: '/pages/login/login',
    complete() {
      setTimeout(() => {
        isRedirecting = false;
      }, 500);
    }
  });
};

const request = (url, method = 'GET', data = {}) => {
  return new Promise((resolve, reject) => {
    wx.request({
      url: app.globalData.baseUrl + url,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        'Authorization': app.globalData.token ? 'Bearer ' + app.globalData.token : ''
      },
      success(res) {
        if (res.statusCode === 401 || (res.data && res.data.code === 401)) {
          handleUnauthorized();
          reject(new Error('未授权'));
        } else if (res.statusCode === 200) {
          resolve(res.data);
        } else {
          reject(new Error('请求失败'));
        }
      },
      fail(err) {
        wx.showToast({ title: '网络错误', icon: 'none' });
        reject(err);
      }
    });
  });
};

const get = (url, data) => request(url, 'GET', data);
const post = (url, data) => request(url, 'POST', data);
const put = (url, data) => request(url, 'PUT', data);
const del = (url, data) => request(url, 'DELETE', data);

module.exports = { request, get, post, put, del };
