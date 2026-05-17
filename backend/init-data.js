const mongoose = require('mongoose');
require('dotenv').config();

const Store = require('./models/Store');
const Table = require('./models/Table');

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => {
    console.log(err);
    process.exit(1);
  });

const stores = [
  {
    name: '24小时自助台球(中关村店)',
    address: '北京市海淀区中关村大街1号',
    latitude: 39.908860,
    longitude: 116.397390,
    phone: '010-88888888',
    businessHours: '24小时营业',
    pricePerHour: 35,
    depositAmount: 50,
    status: 1
  },
  {
    name: '自助台球(国贸店)',
    address: '北京市朝阳区建国门外大街1号',
    latitude: 39.908580,
    longitude: 116.460500,
    phone: '010-66666666',
    businessHours: '09:00-24:00',
    pricePerHour: 45,
    depositAmount: 50,
    status: 1
  },
  {
    name: '自助台球(望京店)',
    address: '北京市朝阳区望京SOHO',
    latitude: 39.990960,
    longitude: 116.474720,
    phone: '010-77777777',
    businessHours: '24小时营业',
    pricePerHour: 38,
    depositAmount: 50,
    status: 1
  }
];

async function initData() {
  try {
    console.log('开始初始化数据...');

    await Store.deleteMany({});
    console.log('已清空门店数据');

    const createdStores = await Store.create(stores);
    console.log(`已创建 ${createdStores.length} 个门店`);

    const tables = [];
    createdStores.forEach(store => {
      for (let i = 1; i <= 6; i++) {
        tables.push({
          storeId: store._id,
          tableNumber: i.toString().padStart(2, '0'),
          tableType: i <= 4 ? '中式八球' : '斯诺克',
          status: '空闲',
          qrCode: `table_${store._id}_${i}`,
          deviceId: `DEVICE_${store._id}_${i}`
        });
      }
    });

    await Table.deleteMany({});
    console.log('已清空球桌数据');

    await Table.create(tables);
    console.log(`已创建 ${tables.length} 个球桌`);

    console.log('数据初始化完成！');
    process.exit(0);
  } catch (error) {
    console.error('初始化失败:', error);
    process.exit(1);
  }
}

initData();
