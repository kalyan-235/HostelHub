import { Announcement, Attendance, Fee, LeaveRequest, MenuItem, Room, Ticket, User } from '../models/index.js';
import { publicUser, eventClients } from './shared.js';

export const events = (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  res.flushHeaders();
  res.write('event: connected\ndata: {}\n\n');
  eventClients.add(res);
  const heartbeat = setInterval(() => res.write(': keep-alive\n\n'), 25000);
  heartbeat.unref();
  res.on('close', () => {
    clearInterval(heartbeat);
    eventClients.delete(res);
  });
};

export const getData = async (req, res) => {
  const isStudent = req.user.role === 'student';
  const isManager = ['admin', 'warden'].includes(req.user.role);
  const canViewResidentRecords = isStudent || isManager;
  const userId = req.user._id;
  const [rooms, tickets, leaves, menu, fees, announcements, attendance, users] = await Promise.all([
    Room.find(isStudent ? { residents: userId } : isManager ? {} : { _id: { $exists: false } }).populate('residents', 'name studentId').sort({ block: 1, number: 1 }).limit(200).lean(),
    Ticket.find(isStudent ? { student: userId } : {}).populate('student', 'name studentId').populate('assignee', 'name').sort({ createdAt: -1 }).limit(100).lean(),
    canViewResidentRecords ? LeaveRequest.find(isStudent ? { student: userId } : {}).populate('student', 'name studentId').sort({ createdAt: -1 }).limit(100).lean() : [],
    canViewResidentRecords ? MenuItem.find({ date: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } }).sort({ date: 1, meal: 1 }).limit(32).lean() : [],
    canViewResidentRecords ? Fee.find(isStudent ? { student: userId } : {}).populate('student', 'name studentId').sort({ dueDate: 1 }).limit(100).lean() : [],
    Announcement.find({
      $or: [
        { audience: 'all' },
        { audience: req.user.role === 'student' ? 'students' : 'staff' }
      ]
    }).populate('author', 'name').sort({ urgent: -1, createdAt: -1 }).limit(50).lean(),
    canViewResidentRecords ? Attendance.find(isStudent ? { student: userId } : {}).populate('student', 'name studentId').populate('markedBy', 'name').sort({ date: -1 }).limit(100).lean() : [],
    isManager ? User.find({ role: { $in: ['student', 'staff'] } }).select('name email role studentId phone').sort({ name: 1 }).limit(300).lean() : []
  ]);
  res.json({
    rooms: rooms.map((room) => ({ ...room, residents: room.residents || [] })),
    tickets, leaves, menu, fees, announcements, attendance,
    users: users.map(publicUser),
    me: publicUser(req.user)
  });
};
