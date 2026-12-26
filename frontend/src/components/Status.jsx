import { pretty } from '../utils/format.js';

export function Status({ value }) {
  const normalized = value === 'in_progress' ? 'progress' : value;
  return <span className={`status status-${normalized}`}><i />{pretty(value)}</span>;
}
