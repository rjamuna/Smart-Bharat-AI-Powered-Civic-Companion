const mongoose = require('mongoose');

const schemeSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  benefits: { type: String, required: true },
  eligibility: { type: String, required: true },
  requiredDocuments: [{ type: String }],
  officialWebsite: { type: String },
  category: {
    type: String,
    enum: ['health', 'education', 'agriculture', 'employment', 'women_welfare', 'senior_citizen', 'disability', 'housing', 'finance', 'other'],
    required: true
  },
  targetGender: { type: String, enum: ['all', 'male', 'female'], default: 'all' },
  minAge: { type: Number, default: 0 },
  maxAge: { type: Number, default: 100 },
  incomeLimit: { type: String },
  states: [{ type: String }],
  isActive: { type: Boolean, default: true },
  applicationProcess: { type: String },
  deadline: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Scheme', schemeSchema);
