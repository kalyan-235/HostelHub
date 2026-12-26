import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const userSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['student', 'warden', 'admin', 'staff'], default: 'student' },
  studentId: { type: String, trim: true, default: '' },
  phone: { type: String, trim: true, default: '' },
  roomAssignmentVersion: { type: Number, default: 0, select: false }
}, { timestamps: true });

const roomSchema = new Schema({
  number: { type: String, required: true, trim: true },
  block: { type: String, required: true, trim: true },
  floor: { type: Number, default: 0 },
  capacity: { type: Number, required: true, min: 1, max: 12 },
  residents: { type: [{ type: Schema.Types.ObjectId, ref: 'User' }], default: undefined }
}, { timestamps: true });
roomSchema.index({ number: 1, block: 1 }, { unique: true });

const ticketSchema = new Schema({
  student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  category: { type: String, enum: ['plumbing', 'electrical', 'cleaning', 'furniture', 'other'], default: 'other' },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  priority: { type: String, enum: ['low', 'normal', 'urgent'], default: 'normal' },
  status: { type: String, enum: ['open', 'in_progress', 'resolved'], default: 'open' },
  assignee: { type: Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true });

const leaveSchema = new Schema({
  student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  destination: { type: String, required: true, trim: true, maxlength: 120 },
  reason: { type: String, required: true, trim: true, maxlength: 500 },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  reviewer: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  reviewNote: { type: String, trim: true, maxlength: 300, default: '' }
}, { timestamps: true });

const menuSchema = new Schema({
  date: { type: Date, required: true },
  meal: { type: String, enum: ['breakfast', 'lunch', 'snacks', 'dinner'], required: true },
  items: { type: [String], required: true },
  note: { type: String, trim: true, maxlength: 250, default: '' }
}, { timestamps: true });
menuSchema.index({ date: 1, meal: 1 }, { unique: true });

const feeSchema = new Schema({
  student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, required: true, trim: true, maxlength: 120 },
  amount: { type: Number, required: true, min: 0 },
  dueDate: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'paid', 'overdue'], default: 'pending' },
  paidAt: { type: Date, default: null }
}, { timestamps: true });

const announcementSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  message: { type: String, required: true, trim: true, maxlength: 1500 },
  audience: { type: String, enum: ['all', 'students', 'staff'], default: 'all' },
  urgent: { type: Boolean, default: false },
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

const attendanceSchema = new Schema({
  student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ['present', 'absent', 'late'], required: true },
  note: { type: String, trim: true, maxlength: 200, default: '' },
  markedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
attendanceSchema.index({ student: 1, date: 1 }, { unique: true });

export const User = model('User', userSchema);
export const Room = model('Room', roomSchema);
export const Ticket = model('Ticket', ticketSchema);
export const LeaveRequest = model('LeaveRequest', leaveSchema);
export const MenuItem = model('MenuItem', menuSchema);
export const Fee = model('Fee', feeSchema);
export const Announcement = model('Announcement', announcementSchema);
export const Attendance = model('Attendance', attendanceSchema);
