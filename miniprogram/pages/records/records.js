const app = getApp();

Page({
  data: {
    activeTab: 'all',
    records: []
  },

  onShow() {
    this.loadRecords();
  },

  loadRecords() {
    app.request({
      url: app.globalData.baseUrl + '/balance/records'
    }).then(data => {
      let filtered = data;
      if (this.data.activeTab !== 'all') {
        let typeMap = {
          'recharge': '充值',
          'consume': '消费',
          'refund': '退款'
        };
        filtered = data.filter(item => item.type === typeMap[this.data.activeTab]);
      }
      this.setData({ records: filtered });
    });
  },

  switchTab(e) {
    this.setData({ activeTab: e.currentTarget.dataset.tab });
    this.loadRecords();
  },

  getTypeText(type) {
    return type;
  },

  getAmountText(item) {
    if (['充值', '退款', '押金退还'].includes(item.type)) {
      return '+' + item.amount;
    }
    return '-' + item.amount;
  },

  formatTime(timeStr) {
    const date = new Date(timeStr);
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  }
});
