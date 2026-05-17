const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  openid: { type: String, required: true, unique: true },
  nickname: { type: String, default: '' },
  avatar: { type: String, default: '' },
  phone: { type: String, default: '' },
  balance: { type: Number, default: 0 },
  deposit: { type: Number, default: 0 },
  createTime: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
