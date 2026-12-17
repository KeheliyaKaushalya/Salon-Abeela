const fail = require('../middleware/fail');
const User = require('../models/User');

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (err) {
    fail(res, err);
  }
};

exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    fail(res, err);
  }
};

exports.updateUser = async (req, res) => {
  if (req.user._id.equals(req.params.id))
    return res
      .status(403)
      .json({ success: false, message: 'Use your profile to edit your own account' });
  try {
    const { name, email, phone, role, isActive } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { name, email, phone, role, isActive }, $inc: { tokenVersion: 1 } },
      { new: true, runValidators: true },
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    fail(res, err);
  }
};

exports.deleteUser = async (req, res) => {
  if (req.user._id.equals(req.params.id))
    return res
      .status(403)
      .json({ success: false, message: 'Use your profile to edit your own account' });
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    fail(res, err);
  }
};
