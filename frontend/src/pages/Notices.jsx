import { Bell } from 'lucide-react';
import { initials, dateLabel, fullName, pretty, avatarTone } from '../utils/format.js';
import { EmptyState } from '../components/EmptyState.jsx';

export function Notices({ data }) {
  return <div className="notice-grid">{data.announcements.map((item) => <article className={`notice-card ${item.urgent ? 'notice-urgent' : ''}`} key={item._id}><div className="notice-card-top"><span className={`notice-icon ${item.urgent ? 'notice-icon-urgent' : ''}`}><Bell size={18} /></span>{item.urgent && <span className="urgent-tag">URGENT</span>}<time>{dateLabel(item.createdAt)}</time></div><h2>{item.title}</h2><p>{item.message}</p><div className="notice-footer"><div className={`avatar avatar-small ${avatarTone(fullName(item.author))}`}>{initials(fullName(item.author))}</div><span>{fullName(item.author)}</span><span className="audience-tag">{pretty(item.audience)}{item.audience !== 'all' ? ' only' : ''}</span></div></article>)}{!data.announcements.length && <EmptyState title="All caught up" text="New announcements from your residence team will show up here." />}</div>;
}
