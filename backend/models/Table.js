const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  storeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
  tableNumber: { type: String, required: true },
  tableType: { type: String, default: '中式八球' },
  status: { type: String, enum: ['空闲', '使用中', '预约中', '维护中'], default: '空闲' },
  currentOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  qrCode: { type: String },
  deviceId: { type: String },
  createTime: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Table', tableSchema);
