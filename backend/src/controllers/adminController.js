const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Scheme = require('../models/Scheme');
const Announcement = require('../models/Announcement');

exports.getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalComplaints, pendingComplaints, resolvedComplaints, totalSchemes, recentComplaints, categoryStats] = await Promise.all([
      User.countDocuments({ role: 'citizen' }),
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: 'pending' }),
      Complaint.countDocuments({ status: 'resolved' }),
      Scheme.countDocuments({ isActive: true }),
      Complaint.find().populate('citizen', 'name email').sort({ createdAt: -1 }).limit(5),
      Complaint.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }])
    ]);

    res.json({
      success: true,
      stats: { totalUsers, totalComplaints, pendingComplaints, resolvedComplaints, totalSchemes },
      recentComplaints,
      categoryStats
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const query = { role: 'citizen' };
    if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];

    const total = await User.countDocuments(query);
    const users = await User.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
    res.json({ success: true, users, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, user, message: `User ${user.isActive ? 'activated' : 'deactivated'}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
