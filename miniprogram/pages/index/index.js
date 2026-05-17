const app = getApp();

Page({
  data: {
    userInfo: {},
    stores: [],
    currentOrder: null,
    countdown: ''
  },

  onLoad() {
    this.setData({ userInfo: app.globalData.userInfo || {} });
  },

  onShow() {
    this.loadStores();
    this.loadCurrentOrder();
  },

  loadStores() {
    app.request({
      url: app.globalData.baseUrl + '/stores'
    }).then(data => {
      this.setData({ stores: data.slice(0, 3) });
    });
  },

  loadCurrentOrder() {
    app.request({
      url: app.globalData.baseUrl + '/orders?status=进行中'
    }).then(data => {
      if (data.length > 0) {
        this.setData({ currentOrder: data[0] });
        this.startCountdown(data[0]);
      }
    });
  },

  startCountdown(order) {
    const endTime = new Date(order.bookedEndTime).getTime();
    const timer = setInterval(() => {
      const now = Date.now();
      const diff = endTime - now;
      
      if (diff <= 0) {
        clearInterval(timer);
        this.setData({ countdown: '已结束' });
        return;
      }
      
      const hours = Math.floor(diff / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      
      this.setData({
        countdown: `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      });
    }, 1000);
  },

  goToMy() {
    wx.switchTab({ url: '/pages/my/my' });
  },

  goToRecharge() {
    wx.navigateTo({ url: '/pages/balance/balance' });
  },

  goToMap() {
    wx.switchTab({ url: '/pages/map/map' });
  },

  goToOrder() {
    wx.switchTab({ url: '/pages/order/order' });
  },

  goToRecords() {
    wx.navigateTo({ url: '/pages/records/records' });
  },

  goToStore(e) {
    wx.navigateTo({ url: '/pages/store/store?id=' + e.currentTarget.dataset.id });
  },

  goToOrderDetail(e) {
    wx.navigateTo({ url: '/pages/order-detail/order-detail?id=' + e.currentTarget.dataset.id });
  },

  showQRCode() {
    wx.scanCode({
      success: res => {
        const tableId = res.result;
        wx.navigateTo({ url: '/pages/table/table?id=' + tableId });
      }
    });
  }
});
