const fail = require('../middleware/fail');
const Service = require('../models/Service');

exports.getServices = async (req, res) => {
  try {
    const filter = req.user?.role === 'admin' ? {} : { isActive: true };
    const services = await Service.find(filter).sort({ category: 1, name: 1 });
    res.json({ success: true, count: services.length, services });
  } catch (err) {
    fail(res, err);
  }
};

exports.getService = async (req, res) => {
  try {
    const service = await Service.findOne({ _id: req.params.id, isActive: true });
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    res.json({ success: true, service });
  } catch (err) {
    fail(res, err);
  }
};

exports.createService = async (req, res) => {
  try {
    const { name, price, duration, category, icon, description } = req.body;
    if (!name || price == null || !duration || !category)
      return res
        .status(400)
        .json({ success: false, message: 'Name, price, duration and category are required' });
    const service = await Service.create({ name, price, duration, category, icon, description });
    res.status(201).json({ success: true, service });
  } catch (err) {
    fail(res, err);
  }
};

exports.updateService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      Object.fromEntries(
        Object.entries(req.body).filter(([key]) =>
          'name price duration category icon description isActive'.split(' ').includes(key),
        ),
      ),
      { new: true, runValidators: true },
    );
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    res.json({ success: true, service });
  } catch (err) {
    fail(res, err);
  }
};

exports.deleteService = async (req, res) => {
  try {
    await Service.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Service deleted' });
  } catch (err) {
    fail(res, err);
  }
};
