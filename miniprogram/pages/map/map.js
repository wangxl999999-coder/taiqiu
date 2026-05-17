const app = getApp();

Page({
  data: {
    latitude: 39.908860,
    longitude: 116.397390,
    stores: [],
    markers: [],
    selectedStoreId: null
  },

  onShow() {
    this.loadStores();
    this.getLocation();
  },

  getLocation() {
    wx.getLocation({
      type: 'gcj02',
      success: res => {
        this.setData({
          latitude: res.latitude,
          longitude: res.longitude
        });
      },
      fail: () => {
        console.log('获取位置失败，使用默认位置');
      }
    });
  },

  loadStores() {
    app.request({
      url: app.globalData.baseUrl + '/stores'
    }).then(data => {
      const markers = data.map(store => ({
        id: store._id,
        latitude: store.latitude,
        longitude: store.longitude,
        width: 30,
        height: 30,
        iconPath: '/images/marker.png',
        callout: {
          content: store.name,
          fontSize: 12,
          borderRadius: 8,
          padding: 8
        }
      }));
      
      this.setData({ 
        stores: data,
        markers
      });
    });
  },

  onMarkerTap(e) {
    const storeId = e.detail.markerId;
    this.setData({ selectedStoreId: storeId });
  },

  selectStore(e) {
    const store = e.currentTarget.dataset.store;
    this.setData({ 
      selectedStoreId: store._id,
      latitude: store.latitude,
      longitude: store.longitude
    });
  },

  goToStore(e) {
    wx.navigateTo({ url: '/pages/store/store?id=' + e.currentTarget.dataset.id });
  }
});
