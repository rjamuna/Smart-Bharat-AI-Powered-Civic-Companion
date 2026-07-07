const mongoose = require('mongoose');

const timelineSchema = new mongoose.Schema({
  status: String,
  message: String,
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: { type: Date, default: Date.now }
});

const complaintSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['road', 'street_light', 'garbage', 'water_supply', 'electricity', 'drainage', 'traffic', 'pollution', 'public_transport', 'health', 'education', 'other'],
    required: true
  },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  status: { type: String, enum: ['pending', 'assigned', 'in_progress', 'resolved', 'rejected'], default: 'pending' },
  location: {
    address: String,
    city: String,
    state: String,
    pincode: String,
    coordinates: { lat: Number, lng: Number }
  },
  images: [{ type: String }],
  citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  adminRemarks: { type: String, default: '' },
  aiSummary: { type: String, default: '' },
  sentimentScore: { type: Number },
  timeline: [timelineSchema],
  resolvedAt: Date
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);
