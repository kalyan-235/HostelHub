import { Activity, ArrowDownRight, ArrowUpRight, BedDouble, CalendarDays, Check, Clock3, CreditCard, Hammer, Users } from 'lucide-react';
import { initials, dateLabel, fullName, pretty, avatarTone, roomFor, mealShort } from '../utils/format.js';
import { PanelHeading } from '../components/PanelHeading.jsx';
import { Empty } from '../components/Empty.jsx';
import { Status } from '../components/Status.jsx';

export function Overview({ user, data, onNavigate }) {
  const isStudent = user.role === 'student';
  const occupied = data.rooms.reduce((total, room) => total + room.residents.length, 0);
  const capacity = data.rooms.reduce((total, room) => total + room.capacity, 0);
  const pending = data.leaves.filter((item) => item.status === 'pending').length;
  const openTickets = data.tickets.filter((item) => item.status !== 'resolved').length;
  const pendingFees = data.fees.filter((fee) => fee.status !== 'paid').length;
  const isStaff = user.role === 'staff';
  const assignedToMe = data.tickets.filter((item) => (item.assignee?._id || item.assignee?.id) === (user._id || user.id));
  const stats = isStudent ? [
    { label: 'My room', value: roomFor(data.rooms, user._id || user.id)?.number || 'Not assigned', helper: roomFor(data.rooms, user._id || user.id)?.block || 'Ask your residence team', icon: BedDouble, tone: 'lavender' },
    { label: 'My requests', value: data.tickets.length, helper: `${data.tickets.filter((item) => item.status === 'in_progress').length} currently in progress`, icon: Hammer, tone: 'orange' },
    { label: 'Fee status', value: pendingFees ? `${pendingFees} due` : 'All clear', helper: pendingFees ? 'Check your payment schedule' : 'You’re all caught up', icon: CreditCard, tone: 'mint' },
    { label: 'Leave requests', value: pending ? `${pending} pending` : 'Up to date', helper: 'Track your applications here', icon: CalendarDays, tone: 'blue' }
  ] : isStaff ? [
    { label: 'Assigned to me', value: assignedToMe.filter((item) => item.status !== 'resolved').length, helper: 'Open tasks in your queue', icon: Hammer, tone: 'orange' },
    { label: 'Active requests', value: openTickets, helper: 'Residence requests in progress', icon: Activity, tone: 'lavender' },
    { label: 'Urgent requests', value: data.tickets.filter((item) => item.priority === 'urgent' && item.status !== 'resolved').length, helper: 'High-priority issues to review', icon: Clock3, tone: 'blue' },
    { label: 'Resolved', value: data.tickets.filter((item) => item.status === 'resolved').length, helper: 'Requests completed', icon: Check, tone: 'mint' }
  ] : [
    { label: 'Bed occupancy', value: `${occupied} / ${capacity}`, helper: `${capacity ? Math.round((occupied / capacity) * 100) : 0}% of beds assigned`, icon: BedDouble, tone: 'lavender' },
    { label: 'Open maintenance', value: openTickets, helper: 'Requests awaiting resolution', icon: Hammer, tone: 'orange' },
    { label: 'Leave to review', value: pending, helper: 'Applications awaiting a decision', icon: CalendarDays, tone: 'mint' },
    { label: 'Residence residents', value: data.users.filter((person) => person.role === 'student').length, helper: 'Students in your residence', icon: Users, tone: 'blue' }
  ];
  const room = roomFor(data.rooms, user._id || user.id);
  return <>
    <div className="overview-welcome">
      <div><span className="welcome-kicker"><span className="online-dot" /> YOUR RESIDENCE, AT A GLANCE</span><h2>{isStudent ? 'Make yourself at home.' : isStaff ? 'Keep things running smoothly.' : 'A better day starts here.'}</h2><p>{isStudent ? 'Everything you need for a comfortable stay, together in one place.' : 'Stay on top of the people and requests that keep your community moving.'}</p><button onClick={() => onNavigate(isStaff ? 'repairs' : 'notices')}>{isStaff ? 'View your work queue' : 'See residence updates'} <ArrowUpRight size={16} /></button></div>
      <div className="welcome-art" aria-hidden="true"><BedDouble size={42} strokeWidth={1.4} /><span>LIVE WELL.<br />STAY CONNECTED.</span></div>
    </div>
    <div className="stats-grid">{stats.map(({ label, value, helper, icon: Icon, tone }, index) => <article className="stat-card" key={label}><div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon size={18} /></span></div><div className="stat-value">{value}</div><div className="stat-helper">{index === 0 && !isStudent && <span className="trend-up"><ArrowUpRight size={13} /></span>}{helper}</div></article>)}</div>
    <div className="overview-grid">
      <section className="panel occupancy-panel"><PanelHeading eyebrow={isStudent ? 'YOUR SPACE' : isStaff ? 'YOUR WORK QUEUE' : 'ROOMS & BEDS'} title={isStudent ? 'Your residence' : isStaff ? 'Maintenance at a glance' : 'Residence snapshot'} action={isStaff ? 'View requests' : 'View rooms'} onAction={() => onNavigate(isStaff ? 'repairs' : 'rooms')} />
        {isStudent ? <div className="room-feature"><div className="room-feature-icon"><BedDouble size={21} /></div><div className="room-feature-copy"><span>ASSIGNED ROOM</span><h3>{room ? `${room.block} · Room ${room.number}` : 'Your room is being arranged'}</h3><p>{room ? `${room.residents.length} of ${room.capacity} beds occupied · Floor ${room.floor}` : 'Your warden will update your room assignment here.'}</p></div><div className="room-feature-badge"><span />{room ? 'ACTIVE' : 'PENDING'}</div></div> : isStaff ? <div className="room-feature"><div className="room-feature-icon"><Hammer size={21} /></div><div className="room-feature-copy"><span>ASSIGNED TO YOU</span><h3>{assignedToMe.filter((item) => item.status !== 'resolved').length} open {assignedToMe.filter((item) => item.status !== 'resolved').length === 1 ? 'request' : 'requests'}</h3><p>{assignedToMe.filter((item) => item.status === 'urgent').length} urgent · {assignedToMe.filter((item) => item.status === 'in_progress').length} in progress</p></div><div className="room-feature-badge"><span />ACTIVE</div></div> : <div className="occupancy-content"><div className="occupancy-ring" style={{ '--percent': `${capacity ? occupied / capacity * 100 : 0}%` }}><div><strong>{capacity ? Math.round(occupied / capacity * 100) : 0}<small>%</small></strong><span>OCCUPIED</span></div></div><div className="occupancy-legend"><div><i className="legend-occupied" /><span>Occupied beds</span><b>{occupied}</b></div><div><i className="legend-available" /><span>Available beds</span><b>{capacity - occupied}</b></div>        <div className="occupancy-note"><span className="online-dot" />Across {data.rooms.length} rooms in {new Set(data.rooms.map((item) => item.block)).size} blocks</div></div></div>}
      </section>
      <section className="panel announcements-panel"><PanelHeading eyebrow="THE LATEST" title="Residence updates" action="All updates" onAction={() => onNavigate('notices')} />
        {data.announcements.slice(0, 3).map((item) => <div className="mini-announcement" key={item._id}><span className={`announcement-marker ${item.urgent ? 'urgent' : ''}`}>{item.urgent ? '!' : '↗'}</span><div><div className="mini-announcement-title">{item.title}{item.urgent && <span className="urgent-tag">URGENT</span>}</div><p>{item.message}</p><span className="muted-tiny">{dateLabel(item.createdAt)} · {fullName(item.author)}</span></div></div>)}
        {!data.announcements.length && <Empty text="No new residence updates." />}
      </section>
      <section className="panel meal-panel"><PanelHeading eyebrow="ON THE MENU" title="Today at the dining hall" action="Full menu" onAction={() => onNavigate('dining')} />
        {data.menu.filter((item) => new Date(item.date).toDateString() === new Date().toDateString()).slice(0, 3).map((item) => <div className="meal-row" key={item._id}><div className={`meal-time ${item.meal}`}>{mealShort(item.meal)}</div><div><b>{pretty(item.meal)}</b><span>{item.items.join(' · ')}</span></div><Clock3 size={15} /></div>)}
        {!data.menu.some((item) => new Date(item.date).toDateString() === new Date().toDateString()) && <Empty text="Today’s menu hasn’t been posted yet." />}
      </section>
      <section className="panel activity-panel"><PanelHeading eyebrow={isStudent ? 'YOUR ACTIVITY' : 'NEEDS ATTENTION'} title={isStudent ? 'Recent requests' : 'Open maintenance'} action="View requests" onAction={() => onNavigate('repairs')} />
        {data.tickets.filter((item) => item.status !== 'resolved').slice(0, 3).map((item) => <div className="activity-row" key={item._id}><div className={`activity-avatar ${avatarTone(fullName(item.student))}`}>{initials(fullName(item.student))}</div><div className="activity-copy"><b>{item.title}</b><span>{isStudent ? pretty(item.category) : `${fullName(item.student)} · ${pretty(item.category)}`}</span></div><Status value={item.status} /></div>)}
        {!data.tickets.filter((item) => item.status !== 'resolved').length && <Empty text="No open maintenance requests." />}
      </section>
    </div>
    {user.role === 'student' && <div className="quick-actions"><span className="quick-label">QUICK ACTIONS</span><button onClick={() => onNavigate('repairs')}><span className="quick-icon quick-amber"><Hammer size={17} /></span>Report an issue<ArrowDownRight size={15} /></button><button onClick={() => onNavigate('leave')}><span className="quick-icon quick-blue"><CalendarDays size={17} /></span>Request leave<ArrowDownRight size={15} /></button><button onClick={() => onNavigate('fees')}><span className="quick-icon quick-green"><CreditCard size={17} /></span>Check my fees<ArrowDownRight size={15} /></button></div>}
  </>;
}
