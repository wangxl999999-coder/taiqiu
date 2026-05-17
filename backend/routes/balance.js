const express = require('express');
const User = require('../models/User');
const BalanceRecord = require('../models/BalanceRecord');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/recharge', auth, async (req, res) => {
  try {
    const { amount } = req.body;
    const user = await User.findById(req.userId);
    
    const balanceBefore = user.balance;
    user.balance += amount;
    await user.save();
    
    await BalanceRecord.create({
      userId: req.userId,
      type: '充值',
      amount,
      balanceBefore,
      balanceAfter: user.balance,
      remark: '余额充值'
    });
    
    res.json({ success: true, data: { balance: user.balance } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/records', auth, async (req, res) => {
  try {
    const records = await BalanceRecord.find({ userId: req.userId })
      .sort({ createTime: -1 });
    
    res.json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
