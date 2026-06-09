const app = getApp();

let isRedirecting = false;

const handleUnauthorized = () => {
  wx.removeStorageSync('token');
  wx.removeStorageSync('userInfo');
  app.globalData.token = '';
  app.globalData.userInfo = null;
  if (!isRedirecting) {
    isRedirecting = true;
    wx.navigateTo({
      url: '/pages/login/login',
      complete() {
        isRedirecting = false;
      }
    });
  }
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
        if (res.statusCode === 401) {
          handleUnauthorized();
          reject(new Error('未授权'));
        } else if (res.statusCode === 200) {
          if (res.data.code === 401) {
            handleUnauthorized();
            reject(new Error('未授权'));
          } else {
            resolve(res.data);
          }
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
