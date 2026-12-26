import { Bell, BedDouble, CalendarDays, ClipboardCheck, CreditCard, Hammer, LayoutDashboard, Users, UtensilsCrossed } from 'lucide-react';

export const navigation = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, roles: ['student', 'warden', 'admin', 'staff'] },
  { id: 'rooms', label: 'Room & beds', icon: BedDouble, roles: ['student', 'warden', 'admin'] },
  { id: 'repairs', label: 'Maintenance', icon: Hammer, roles: ['student', 'warden', 'admin', 'staff'] },
  { id: 'leave', label: 'Leave requests', icon: CalendarDays, roles: ['student', 'warden', 'admin'] },
  { id: 'dining', label: 'Dining menu', icon: UtensilsCrossed, roles: ['student', 'warden', 'admin'] },
  { id: 'fees', label: 'Fee payments', icon: CreditCard, roles: ['student', 'warden', 'admin'] },
  { id: 'attendance', label: 'Attendance', icon: ClipboardCheck, roles: ['student', 'warden', 'admin'] },
  { id: 'notices', label: 'Announcements', icon: Bell, roles: ['student', 'warden', 'admin', 'staff'] },
  { id: 'people', label: 'People', icon: Users, roles: ['warden', 'admin'] }
];
