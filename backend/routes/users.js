const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { code, userInfo } = req.body;
    
    let mockOpenid = 'mock_' + Date.now() + Math.random().toString(36).substr(2, 9);
    
    let user = await User.findOne({ openid: mockOpenid });
    
    if (!user) {
      user = new User({
        openid: mockOpenid,
        nickname: userInfo?.nickName || '',
        avatar: userInfo?.avatarUrl || ''
      });
      await user.save();
    }
    
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
    
    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user._id,
          nickname: user.nickname,
          avatar: user.avatar,
          balance: user.balance,
          deposit: user.deposit,
          phone: user.phone
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/info', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    res.json({
      success: true,
      data: {
        id: user._id,
        nickname: user.nickname,
        avatar: user.avatar,
        balance: user.balance,
        deposit: user.deposit,
        phone: user.phone
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/profile', auth, async (req, res) => {
  try {
    const { nickname, avatar, phone } = req.body;
    const user = await User.findByIdAndUpdate(
      req.userId,
      { nickname, avatar, phone },
      { new: true }
    );
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
