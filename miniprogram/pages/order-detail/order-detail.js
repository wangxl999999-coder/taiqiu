const app = getApp();

Page({
  data: {
    order: {}
  },

  onLoad(options) {
    this.setData({ orderId: options.id });
    this.loadOrder();
  },

  loadOrder() {
    app.request({
      url: app.globalData.baseUrl + '/orders/' + this.data.orderId
    }).then(data => {
      this.setData({ order: data });
    });
  },

  formatTime(timeStr) {
    const date = new Date(timeStr);
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  },

  formatFullTime(timeStr) {
    return this.formatTime(timeStr);
  },

  cancelOrder() {
    wx.showModal({
      title: '确认取消',
      content: '确定要取消这个订单吗？',
      success: res => {
        if (res.confirm) {
          app.request({
            url: app.globalData.baseUrl + '/orders/' + this.data.orderId + '/cancel',
            method: 'POST'
          }).then(() => {
            wx.showToast({ title: '已取消' });
            this.loadOrder();
          });
        }
      }
    });
  },

  checkIn() {
    app.request({
      url: app.globalData.baseUrl + '/orders/' + this.data.orderId + '/checkin',
      method: 'POST'
    }).then(data => {
      if (data.lightsOn && data.acOn) {
        wx.showToast({ title: '核销成功，灯和空调已开启', icon: 'none', duration: 2000 });
      } else {
        wx.showToast({ title: '核销成功' });
      }
      this.loadOrder();
    });
  },

  endOrder() {
    wx.showModal({
      title: '结束订单',
      content: '确定要结束这个订单吗？',
      success: res => {
        if (res.confirm) {
          app.request({
            url: app.globalData.baseUrl + '/orders/' + this.data.orderId + '/end',
            method: 'POST'
          }).then(data => {
            wx.showModal({
              title: '订单结算',
              content: `实际消费: ¥${data.actualAmount}\n退还: ¥${data.refundAmount}\n押金退还: ¥${data.depositReturned}`,
              showCancel: false,
              success: () => {
                this.loadOrder();
              }
            });
          });
        }
      }
    });
  },

  applyRefund() {
    wx.showModal({
      title: '申请退款',
      editable: true,
      placeholderText: '请输入退款原因',
      success: res => {
        if (res.confirm) {
          app.request({
            url: app.globalData.baseUrl + '/orders/' + this.data.orderId + '/refund',
            method: 'POST',
            data: { reason: res.content }
          }).then(() => {
            wx.showToast({ title: '申请已提交' });
            this.loadOrder();
          });
        }
      }
    });
  }
});
