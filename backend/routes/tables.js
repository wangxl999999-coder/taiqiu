const express = require('express');
const Table = require('../models/Table');
const Order = require('../models/Order');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const { storeId } = req.query;
    
    let query = {};
    if (storeId) {
      query.storeId = storeId;
    }
    
    const tables = await Table.find(query).populate('storeId');
    res.json({ success: true, data: tables });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id/status', auth, async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);
    res.json({ success: true, data: { status: table.status } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
