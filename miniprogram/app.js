App({
  globalData: {
    userInfo: null,
    token: null,
    baseUrl: 'http://localhost:3000/api'
  },

  onLaunch() {
    const token = wx.getStorageSync('token');
    if (token) {
      this.globalData.token = token;
      this.getUserInfo();
    } else {
      this.login();
    }
  },

  login() {
    wx.login({
      success: res => {
        if (res.code) {
          wx.getUserProfile({
            desc: '用于完善用户资料',
            success: userRes => {
              this.doLogin(res.code, userRes.userInfo);
            },
            fail: () => {
              this.doLogin(res.code, null);
            }
          });
        }
      }
    });
  },

  doLogin(code, userInfo) {
    wx.request({
      url: this.globalData.baseUrl + '/users/login',
      method: 'POST',
      data: { code, userInfo },
      success: res => {
        if (res.data.success) {
          this.globalData.token = res.data.data.token;
          this.globalData.userInfo = res.data.data.user;
          wx.setStorageSync('token', res.data.data.token);
        }
      }
    });
  },

  getUserInfo() {
    wx.request({
      url: this.globalData.baseUrl + '/users/info',
      method: 'GET',
      header: {
        'Authorization': 'Bearer ' + this.globalData.token
      },
      success: res => {
        if (res.data.success) {
          this.globalData.userInfo = res.data.data;
        }
      }
    });
  },

  request(options) {
    return new Promise((resolve, reject) => {
      wx.request({
        ...options,
        header: {
          'Authorization': 'Bearer ' + this.globalData.token,
          ...options.header
        },
        success: res => {
          if (res.data.success) {
            resolve(res.data.data);
          } else {
            wx.showToast({ title: res.data.message || '请求失败', icon: 'none' });
            reject(res.data);
          }
        },
        fail: err => {
          wx.showToast({ title: '网络错误', icon: 'none' });
          reject(err);
        }
      });
    });
  }
})
