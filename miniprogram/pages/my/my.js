const app = getApp();

Page({
  data: {
    userInfo: {}
  },

  onShow() {
    this.setData({ userInfo: app.globalData.userInfo || {} });
  },

  goToBalance() {
    wx.navigateTo({ url: '/pages/balance/balance' });
  },

  goToOrders() {
    wx.switchTab({ url: '/pages/order/order' });
  },

  goToRecords() {
    wx.navigateTo({ url: '/pages/records/records' });
  },

  goToMap() {
    wx.switchTab({ url: '/pages/map/map' });
  },

  showService() {
    wx.showModal({
      title: '联系客服',
      content: '客服电话: 400-888-8888\n工作时间: 9:00-21:00',
      showCancel: false
    });
  },

  showAbout() {
    wx.showModal({
      title: '关于我们',
      content: '自助台球 - 无人值守自助台球厅\n版本 1.0.0',
      showCancel: false
    });
  }
});
