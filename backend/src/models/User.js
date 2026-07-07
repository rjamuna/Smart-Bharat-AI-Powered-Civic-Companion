const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  phone: { type: String, trim: true },
  role: { type: String, enum: ['citizen', 'admin'], default: 'citizen' },
  avatar: { type: String, default: '' },
  state: { type: String, default: '' },
  city: { type: String, default: '' },
  age: { type: Number },
  gender: { type: String, enum: ['male', 'female', 'other', ''] },
  occupation: { type: String, default: '' },
  income: { type: String, default: '' },
  category: { type: String, default: '' },
  education: { type: String, default: '' },
  disability: { type: Boolean, default: false },
  language: { type: String, default: 'en' },
  isActive: { type: Boolean, default: true },
  notifications: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Notification' }]
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
