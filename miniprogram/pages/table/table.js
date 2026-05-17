const app = getApp();

Page({
  data: {
    table: {},
    store: {},
    currentOrder: null,
    selectedDuration: 2,
    totalAmount: 0
  },

  onLoad(options) {
    this.setData({ tableId: options.id });
    this.loadTable();
  },

  loadTable() {
    app.request({
      url: app.globalData.baseUrl + '/tables'
    }).then(data => {
      const table = data.find(t => t._id === this.data.tableId);
      if (table) {
        this.setData({ 
          table,
          store: table.storeId
        });
        this.calculateTotal();
        
        if (table.currentOrder) {
          this.loadCurrentOrder(table.currentOrder);
        }
      }
    });
  },

  loadCurrentOrder(orderId) {
    app.request({
      url: app.globalData.baseUrl + '/orders/' + orderId
    }).then(data => {
      this.setData({ currentOrder: data });
    });
  },

  selectDuration(e) {
    this.setData({ selectedDuration: parseInt(e.currentTarget.dataset.duration) });
    this.calculateTotal();
  },

  calculateTotal() {
    const total = this.data.selectedDuration * (this.data.store.pricePerHour || 0);
    this.setData({ totalAmount: total });
  },

  confirmBooking() {
    const now = new Date();
    const bookedEndTime = new Date(now.getTime() + this.data.selectedDuration * 3600000);

    app.request({
      url: app.globalData.baseUrl + '/orders',
      method: 'POST',
      data: {
        storeId: this.data.store._id,
        tableId: this.data.table._id,
        bookedStartTime: now.toISOString(),
        bookedEndTime: bookedEndTime.toISOString(),
        duration: this.data.selectedDuration,
        totalAmount: this.data.totalAmount,
        deposit: this.data.store.depositAmount
      }
    }).then(() => {
      wx.showToast({ title: '下单成功' });
      setTimeout(() => {
        wx.switchTab({ url: '/pages/order/order' });
      }, 1500);
    });
  },

  endOrder() {
    wx.showModal({
      title: '结束订单',
      content: '确定要结束这个订单吗？',
      success: res => {
        if (res.confirm) {
          app.request({
            url: app.globalData.baseUrl + '/orders/' + this.data.currentOrder._id + '/end',
            method: 'POST'
          }).then(data => {
            wx.showModal({
              title: '订单结算',
              content: `实际消费: ¥${data.actualAmount}\n退还: ¥${data.refundAmount}\n押金退还: ¥${data.depositReturned}`,
              showCancel: false,
              success: () => {
                this.loadTable();
              }
            });
          });
        }
      }
    });
  },

  formatTime(timeStr) {
    const date = new Date(timeStr);
    return `${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  }
});
