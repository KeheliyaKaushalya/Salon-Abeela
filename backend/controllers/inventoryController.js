const fail = require('../middleware/fail');
const Inventory = require('../models/Inventory');

exports.getInventory = async (req, res) => {
  try {
    const items = await Inventory.find().sort({ category: 1, name: 1 });
    res.json({ success: true, count: items.length, items });
  } catch (err) {
    fail(res, err);
  }
};

exports.createItem = async (req, res) => {
  try {
    const { name, category, stock, minStock, price, unit, supplier } = req.body;
    if (!name || !category || stock === undefined || minStock == null || price == null)
      return res.status(400).json({ success: false, message: 'All fields required' });
    const item = await Inventory.create({ name, category, stock, minStock, price, unit, supplier });
    res.status(201).json({ success: true, item });
  } catch (err) {
    fail(res, err);
  }
};

exports.updateItem = async (req, res) => {
  try {
    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      Object.fromEntries(
        Object.entries(req.body).filter(([key]) =>
          'name category stock minStock price unit supplier'.split(' ').includes(key),
        ),
      ),
      { new: true, runValidators: true },
    );
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, item });
  } catch (err) {
    fail(res, err);
  }
};

exports.deleteItem = async (req, res) => {
  try {
    await Inventory.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Item deleted' });
  } catch (err) {
    fail(res, err);
  }
};

exports.getLowStock = async (req, res) => {
  try {
    const items = await Inventory.find({ $expr: { $lte: ['$stock', '$minStock'] } });
    res.json({ success: true, count: items.length, items });
  } catch (err) {
    fail(res, err);
  }
};
