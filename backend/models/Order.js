const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNo: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  storeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
  tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true },
  startTime: { type: Date },
  endTime: { type: Date },
  bookedStartTime: { type: Date, required: true },
  bookedEndTime: { type: Date, required: true },
  duration: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  deposit: { type: Number, required: true },
  status: { type: String, enum: ['待支付', '已支付', '已核销', '进行中', '已完成', '已取消', '退款中', '已退款'], default: '待支付' },
  isCheckedIn: { type: Boolean, default: false },
  checkInTime: { type: Date },
  actualDuration: { type: Number, default: 0 },
  actualAmount: { type: Number, default: 0 },
  refundAmount: { type: Number, default: 0 },
  remark: { type: String },
  createTime: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);
