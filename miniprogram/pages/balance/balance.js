const app = getApp();

Page({
  data: {
    userInfo: {},
    selectedAmount: 100,
    customAmount: ''
  },

  onShow() {
    this.setData({ userInfo: app.globalData.userInfo || {} });
  },

  selectAmount(e) {
    this.setData({ 
      selectedAmount: parseInt(e.currentTarget.dataset.amount),
      customAmount: ''
    });
  },

  onCustomAmountInput(e) {
    this.setData({ 
      customAmount: e.detail.value,
      selectedAmount: 0
    });
  },

  doRecharge() {
    const amount = this.data.customAmount ? parseFloat(this.data.customAmount) : this.data.selectedAmount;
    
    if (!amount || amount <= 0) {
      wx.showToast({ title: '请输入正确的金额', icon: 'none' });
      return;
    }

    wx.showModal({
      title: '确认充值',
      content: `确定要充值 ¥${amount} 吗？`,
      success: res => {
        if (res.confirm) {
          app.request({
            url: app.globalData.baseUrl + '/balance/recharge',
            method: 'POST',
            data: { amount }
          }).then(() => {
            wx.showToast({ title: '充值成功' });
            app.getUserInfo();
            setTimeout(() => {
              this.setData({ userInfo: app.globalData.userInfo || {} });
            }, 500);
          });
        }
      }
    });
  }
});
