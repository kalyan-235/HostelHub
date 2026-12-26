import { ArrowUpRight } from 'lucide-react';

export function PanelHeading({ eyebrow, title, action, onAction }) {
  return <div className="panel-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div>{action && <button className="text-action" onClick={onAction}>{action}<ArrowUpRight size={14} /></button>}</div>;
}
