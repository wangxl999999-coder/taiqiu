const app = getApp();

Page({
  data: {
    activeTab: 'all',
    orders: []
  },

  onShow() {
    this.loadOrders();
  },

  loadOrders() {
    let status = '';
    switch (this.data.activeTab) {
      case 'paid': status = '已支付'; break;
      case 'ongoing': status = '进行中'; break;
      case 'completed': status = '已完成'; break;
    }

    let url = app.globalData.baseUrl + '/orders';
    if (status) {
      url += '?status=' + encodeURIComponent(status);
    }

    app.request({ url }).then(data => {
      this.setData({ orders: data });
    });
  },

  switchTab(e) {
    this.setData({ activeTab: e.currentTarget.dataset.tab });
    this.loadOrders();
  },

  goToDetail(e) {
    wx.navigateTo({ url: '/pages/order-detail/order-detail?id=' + e.currentTarget.dataset.id });
  },

  cancelOrder(e) {
    wx.showModal({
      title: '确认取消',
      content: '确定要取消这个订单吗？',
      success: res => {
        if (res.confirm) {
          app.request({
            url: app.globalData.baseUrl + '/orders/' + e.currentTarget.dataset.id + '/cancel',
            method: 'POST'
          }).then(() => {
            wx.showToast({ title: '已取消' });
            this.loadOrders();
          });
        }
      }
    });
  },

  checkIn(e) {
    app.request({
      url: app.globalData.baseUrl + '/orders/' + e.currentTarget.dataset.id + '/checkin',
      method: 'POST'
    }).then(data => {
      if (data.lightsOn && data.acOn) {
        wx.showToast({ title: '核销成功，灯和空调已开启', icon: 'none', duration: 2000 });
      } else {
        wx.showToast({ title: '核销成功' });
      }
      this.loadOrders();
    });
  },

  endOrder(e) {
    wx.showModal({
      title: '结束订单',
      content: '确定要结束这个订单吗？',
      success: res => {
        if (res.confirm) {
          app.request({
            url: app.globalData.baseUrl + '/orders/' + e.currentTarget.dataset.id + '/end',
            method: 'POST'
          }).then(data => {
            wx.showModal({
              title: '订单结算',
              content: `实际消费: ¥${data.actualAmount}\n退还: ¥${data.refundAmount}\n押金退还: ¥${data.depositReturned}`,
              showCancel: false
            });
            this.loadOrders();
          });
        }
      }
    });
  },

  formatTime(timeStr) {
    const date = new Date(timeStr);
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  }
});
