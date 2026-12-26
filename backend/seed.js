import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {
  Announcement, Attendance, Fee, LeaveRequest, MenuItem, Room, Ticket, User
} from './models/index.js';

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) });

const password = 'HostelHub!2026';
const today = new Date();
today.setHours(0, 0, 0, 0);
const day = (offset) => new Date(today.getTime() + offset * 86400000);

try {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hostelhub');
  if (process.env.NODE_ENV === 'production') throw new Error('Demo seeding is disabled in production.');
  if (await User.estimatedDocumentCount() > 0) {
    throw new Error('Refusing to seed a non-empty database. Use an empty development database.');
  }
  const hash = await bcrypt.hash(password, 12);
  const [admin, warden, staff, ava, noah, mia] = await User.create([
    { name: 'Jordan Lee', email: 'admin@hostelhub.test', password: hash, role: 'admin' },
    { name: 'Priya Sharma', email: 'warden@hostelhub.test', password: hash, role: 'warden' },
    { name: 'Sam Wilson', email: 'staff@hostelhub.test', password: hash, role: 'staff' },
    { name: 'Ava Patel', email: 'ava@student.hostelhub.test', password: hash, role: 'student', studentId: 'STU-2401' },
    { name: 'Noah Kim', email: 'noah@student.hostelhub.test', password: hash, role: 'student', studentId: 'STU-2402' },
    { name: 'Mia Chen', email: 'mia@student.hostelhub.test', password: hash, role: 'student', studentId: 'STU-2403' }
  ]);
  await Room.create([
    { number: '101', block: 'Maple Hall', floor: 1, capacity: 2, residents: [ava._id] },
    { number: '102', block: 'Maple Hall', floor: 1, capacity: 3, residents: [noah._id, mia._id] },
    { number: '204', block: 'Cedar House', floor: 2, capacity: 2 },
    { number: '205', block: 'Cedar House', floor: 2, capacity: 2 }
  ]);
  await Ticket.create([
    { student: ava._id, title: 'Desk lamp is flickering', category: 'electrical', description: 'The desk lamp flickers when switched on.', priority: 'normal', status: 'in_progress', assignee: staff._id },
    { student: noah._id, title: 'Bathroom tap leaking', category: 'plumbing', description: 'The cold-water tap keeps dripping.', priority: 'urgent' }
  ]);
  await LeaveRequest.create([
    { student: ava._id, destination: 'Downtown', reason: 'Family visit for the weekend.', startDate: day(3), endDate: day(5) },
    { student: noah._id, destination: 'Home', reason: 'Travelling home for a family event.', startDate: day(6), endDate: day(8), status: 'approved', reviewer: warden._id }
  ]);
  await MenuItem.create([
    { date: day(0), meal: 'breakfast', items: ['Masala dosa', 'Coconut chutney', 'Fresh fruit'] },
    { date: day(0), meal: 'lunch', items: ['Steamed rice', 'Dal tadka', 'Seasonal vegetables'] },
    { date: day(0), meal: 'dinner', items: ['Paneer curry', 'Jeera rice', 'Salad'] },
    { date: day(1), meal: 'breakfast', items: ['Poha', 'Yogurt', 'Tea or coffee'] }
  ]);
  await Fee.create([
    { student: ava._id, description: 'January residence fee', amount: 12500, dueDate: day(7), status: 'pending' },
    { student: noah._id, description: 'January residence fee', amount: 12500, dueDate: day(-2), status: 'overdue' },
    { student: mia._id, description: 'January residence fee', amount: 12500, dueDate: day(7), status: 'paid', paidAt: day(-1) }
  ]);
  await Announcement.create([
    { title: 'Water maintenance — Block B', message: 'Water supply will be interrupted from 2:00–3:00 PM today. Please plan ahead.', audience: 'all', urgent: true, author: warden._id },
    { title: 'Welcome back to campus', message: 'The common room is open until 10 PM. See you there!', audience: 'students', author: admin._id }
  ]);
  await Attendance.create([
    { student: ava._id, date: day(0), status: 'present', markedBy: warden._id },
    { student: noah._id, date: day(0), status: 'late', note: 'Checked in at 10:15 PM', markedBy: warden._id },
    { student: mia._id, date: day(0), status: 'present', markedBy: warden._id }
  ]);
  console.log('Demo data loaded. Demo password:', password);
  console.log('Accounts: admin@hostelhub.test, warden@hostelhub.test, staff@hostelhub.test, ava@student.hostelhub.test');
} catch (error) {
  console.error('Seeding failed:', error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
