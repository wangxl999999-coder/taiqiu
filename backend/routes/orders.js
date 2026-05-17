const express = require('express');
const moment = require('moment');
const Order = require('../models/Order');
const Table = require('../models/Table');
const User = require('../models/User');
const BalanceRecord = require('../models/BalanceRecord');
const auth = require('../middleware/auth');

const router = express.Router();

function generateOrderNo() {
  return 'TQ' + Date.now() + Math.random().toString(36).substr(2, 4).toUpperCase();
}

router.post('/', auth, async (req, res) => {
  try {
    const { storeId, tableId, bookedStartTime, bookedEndTime, duration, totalAmount, deposit } = req.body;
    
    const user = await User.findById(req.userId);
    if (user.balance + user.deposit < totalAmount + deposit) {
      return res.status(400).json({ success: false, message: '余额不足，请先充值' });
    }
    
    const orderNo = generateOrderNo();
    const order = new Order({
      orderNo,
      userId: req.userId,
      storeId,
      tableId,
      bookedStartTime,
      bookedEndTime,
      duration,
      totalAmount,
      deposit,
      status: '已支付'
    });
    
    await order.save();
    
    await Table.findByIdAndUpdate(tableId, { status: '预约中', currentOrder: order._id });
    
    await BalanceRecord.create({
      userId: req.userId,
      type: '消费',
      amount: totalAmount,
      balanceBefore: user.balance,
      balanceAfter: user.balance - totalAmount,
      orderId: order._id,
      remark: '订单消费'
    });
    
    user.balance -= totalAmount;
    user.deposit += deposit;
    await user.save();
    
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const { status } = req.query;
    let query = { userId: req.userId };
    if (status) {
      query.status = status;
    }
    
    const orders = await Order.find(query)
      .populate('storeId')
      .populate('tableId')
      .sort({ createTime: -1 });
    
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('storeId')
      .populate('tableId');
    
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/:id/checkin', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (order.status !== '已支付') {
      return res.status(400).json({ success: false, message: '订单状态不正确' });
    }
    
    order.status = '进行中';
    order.isCheckedIn = true;
    order.checkInTime = new Date();
    order.startTime = new Date();
    await order.save();
    
    await Table.findByIdAndUpdate(order.tableId, { status: '使用中' });
    
    res.json({ success: true, data: { message: '核销成功，球桌已开启', lightsOn: true, acOn: true } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/:id/end', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    const user = await User.findById(req.userId);
    
    if (order.status !== '进行中') {
      return res.status(400).json({ success: false, message: '订单状态不正确' });
    }
    
    const endTime = new Date();
    const actualDuration = Math.ceil((endTime - new Date(order.startTime)) / 60000);
    const actualAmount = Math.ceil(actualDuration / 60 * (order.totalAmount / order.duration));
    
    order.endTime = endTime;
    order.actualDuration = actualDuration;
    order.actualAmount = actualAmount;
    order.status = '已完成';
    await order.save();
    
    await Table.findByIdAndUpdate(order.tableId, { status: '空闲', currentOrder: null });
    
    const refundAmount = order.totalAmount - actualAmount;
    if (refundAmount > 0) {
      user.balance += refundAmount;
      order.refundAmount = refundAmount;
      await order.save();
      
      await BalanceRecord.create({
        userId: req.userId,
        type: '退款',
        amount: refundAmount,
        balanceBefore: user.balance - refundAmount,
        balanceAfter: user.balance,
        orderId: order._id,
        remark: '订单结算退款'
      });
    }
    
    const depositToReturn = order.deposit;
    user.deposit -= depositToReturn;
    user.balance += depositToReturn;
    await user.save();
    
    await BalanceRecord.create({
      userId: req.userId,
      type: '押金退还',
      amount: depositToReturn,
      balanceBefore: user.balance - depositToReturn,
      balanceAfter: user.balance,
      orderId: order._id,
      remark: '押金退还'
    });
    
    res.json({ success: true, data: { actualAmount, refundAmount, depositReturned: depositToReturn } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/:id/cancel', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    const user = await User.findById(req.userId);
    
    if (!['已支付', '预约中'].includes(order.status)) {
      return res.status(400).json({ success: false, message: '订单状态不正确' });
    }
    
    order.status = '已取消';
    await order.save();
    
    await Table.findByIdAndUpdate(order.tableId, { status: '空闲', currentOrder: null });
    
    user.balance += order.totalAmount;
    user.deposit -= order.deposit;
    user.balance += order.deposit;
    await user.save();
    
    await BalanceRecord.create({
      userId: req.userId,
      type: '退款',
      amount: order.totalAmount,
      balanceBefore: user.balance - order.totalAmount,
      balanceAfter: user.balance,
      orderId: order._id,
      remark: '订单取消退款'
    });
    
    res.json({ success: true, message: '订单已取消' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/:id/refund', auth, async (req, res) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);
    
    if (order.status !== '已完成') {
      return res.status(400).json({ success: false, message: '订单状态不正确' });
    }
    
    order.status = '退款中';
    order.remark = reason;
    await order.save();
    
    res.json({ success: true, message: '退款申请已提交' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
