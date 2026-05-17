const app = getApp();

Page({
  data: {
    store: {},
    tables: [],
    selectedTable: null,
    showBooking: false,
    selectedDate: '',
    startTime: '14:00',
    selectedDuration: 2,
    totalAmount: 0
  },

  onLoad(options) {
    const today = new Date();
    const dateStr = today.getFullYear() + '-' + 
      String(today.getMonth() + 1).padStart(2, '0') + '-' + 
      String(today.getDate()).padStart(2, '0');
    
    this.setData({ 
      storeId: options.id,
      selectedDate: dateStr 
    });
    
    this.loadStore();
    this.loadTables();
  },

  loadStore() {
    app.request({
      url: app.globalData.baseUrl + '/stores/' + this.data.storeId
    }).then(data => {
      this.setData({ store: data });
      this.calculateTotal();
    });
  },

  loadTables() {
    app.request({
      url: app.globalData.baseUrl + '/tables?storeId=' + this.data.storeId
    }).then(data => {
      this.setData({ tables: data });
    });
  },

  selectTable(e) {
    const table = e.currentTarget.dataset.table;
    if (table.status !== '空闲') {
      wx.showToast({ title: '该球桌暂不可用', icon: 'none' });
      return;
    }
    this.setData({ selectedTable: table, showBooking: true });
  },

  closeBooking() {
    this.setData({ showBooking: false });
  },

  onDateChange(e) {
    this.setData({ selectedDate: e.detail.value });
  },

  onStartTimeChange(e) {
    this.setData({ startTime: e.detail.value });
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
    if (!this.data.selectedTable) {
      wx.showToast({ title: '请选择球桌', icon: 'none' });
      return;
    }

    const bookedStartTime = new Date(this.data.selectedDate + ' ' + this.data.startTime);
    const bookedEndTime = new Date(bookedStartTime.getTime() + this.data.selectedDuration * 3600000);

    app.request({
      url: app.globalData.baseUrl + '/orders',
      method: 'POST',
      data: {
        storeId: this.data.storeId,
        tableId: this.data.selectedTable._id,
        bookedStartTime: bookedStartTime.toISOString(),
        bookedEndTime: bookedEndTime.toISOString(),
        duration: this.data.selectedDuration,
        totalAmount: this.data.totalAmount,
        deposit: this.data.store.depositAmount
      }
    }).then(() => {
      wx.showToast({ title: '下单成功' });
      this.setData({ showBooking: false });
      setTimeout(() => {
        wx.switchTab({ url: '/pages/order/order' });
      }, 1500);
    });
  }
});
