const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');

exports.createComplaint = async (req, res) => {
  try {
    const { title, description, category, priority, location } = req.body;
    const images = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];
    const parsedLocation = typeof location === 'string' ? JSON.parse(location) : location;

    const complaint = await Complaint.create({
      title, description, category, priority,
      location: parsedLocation,
      images,
      citizen: req.user._id,
      timeline: [{ status: 'pending', message: 'Complaint submitted successfully', updatedBy: req.user._id }]
    });

    await Notification.create({
      user: req.user._id,
      title: 'Complaint Submitted',
      message: `Your complaint "${title}" has been submitted. Complaint ID: ${complaint._id}`,
      type: 'complaint',
      link: `/complaints/${complaint._id}`
    });

    res.status(201).json({ success: true, complaint });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getComplaints = async (req, res) => {
  try {
    const { status, category, priority, page = 1, limit = 10 } = req.query;
    const query = req.user.role === 'admin' ? {} : { citizen: req.user._id };
    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;

    const total = await Complaint.countDocuments(query);
    const complaints = await Complaint.find(query)
      .populate('citizen', 'name email phone')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, complaints, total, pages: Math.ceil(total / limit), currentPage: Number(page) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('citizen', 'name email phone avatar')
      .populate('assignedTo', 'name email')
      .populate('timeline.updatedBy', 'name role');

    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
    if (req.user.role !== 'admin' && complaint.citizen._id.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Access denied' });

    res.json({ success: true, complaint });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateComplaint = async (req, res) => {
  try {
    const { status, adminRemarks, assignedTo, priority } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    if (req.user.role !== 'admin' && complaint.citizen.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Access denied' });

    if (status && status !== complaint.status) {
      complaint.timeline.push({ status, message: adminRemarks || `Status updated to ${status}`, updatedBy: req.user._id });
      complaint.status = status;
      if (status === 'resolved') complaint.resolvedAt = new Date();

      await Notification.create({
        user: complaint.citizen,
        title: 'Complaint Status Updated',
        message: `Your complaint status has been updated to "${status}". ${adminRemarks || ''}`,
        type: 'complaint',
        link: `/complaints/${complaint._id}`
      });
    }

    if (adminRemarks) complaint.adminRemarks = adminRemarks;
    if (assignedTo) complaint.assignedTo = assignedTo;
    if (priority) complaint.priority = priority;

    await complaint.save();
    const updated = await Complaint.findById(complaint._id).populate('citizen', 'name email').populate('assignedTo', 'name email');
    res.json({ success: true, complaint: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
    if (req.user.role !== 'admin' && complaint.citizen.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Access denied' });

    await complaint.deleteOne();
    res.json({ success: true, message: 'Complaint deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { citizen: req.user._id };
    const [total, pending, inProgress, resolved, rejected] = await Promise.all([
      Complaint.countDocuments(query),
      Complaint.countDocuments({ ...query, status: 'pending' }),
      Complaint.countDocuments({ ...query, status: 'in_progress' }),
      Complaint.countDocuments({ ...query, status: 'resolved' }),
      Complaint.countDocuments({ ...query, status: 'rejected' })
    ]);
    res.json({ success: true, stats: { total, pending, inProgress, resolved, rejected } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
