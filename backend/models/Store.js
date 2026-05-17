const mongoose = require('mongoose');

const storeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: { type: String, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  phone: { type: String, required: true },
  businessHours: { type: String, default: '24小时' },
  pricePerHour: { type: Number, required: true },
  depositAmount: { type: Number, required: true },
  status: { type: Number, default: 1 },
  createTime: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Store', storeSchema);
