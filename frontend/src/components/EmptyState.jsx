import { BedDouble } from 'lucide-react';

export function EmptyState({ title, text }) { return <div className="empty-state-card"><span><BedDouble size={21} /></span><h3>{title}</h3><p>{text}</p></div>; }
