const express = require('express');
const Store = require('../models/Store');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const { latitude, longitude, keyword } = req.query;
    
    let query = { status: 1 };
    if (keyword) {
      query.name = { $regex: keyword, $options: 'i' };
    }
    
    const stores = await Store.find(query);
    res.json({ success: true, data: stores });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const store = await Store.findById(req.params.id);
    res.json({ success: true, data: store });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
