const mongoose = require('mongoose');

const balanceRecordSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['充值', '消费', '退款', '押金扣除', '押金退还'], required: true },
  amount: { type: Number, required: true },
  balanceBefore: { type: Number, required: true },
  balanceAfter: { type: Number, required: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  remark: { type: String },
  createTime: { type: Date, default: Date.now }
});

module.exports = mongoose.model('BalanceRecord', balanceRecordSchema);
