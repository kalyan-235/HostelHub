import { CreditCard, Plus } from 'lucide-react';
import { initials, dateLabel, fullName, avatarTone } from '../utils/format.js';
import { Status } from '../components/Status.jsx';
import { EmptyState } from '../components/EmptyState.jsx';

export function Fees({ data, user, onMutate, onModal }) {
  const manager = ['admin', 'warden'].includes(user.role);
  const total = data.fees.filter((item) => item.status !== 'paid').reduce((amount, item) => amount + item.amount, 0);
  return <div className="section-stack"><div className="fee-summary"><div className="fee-summary-icon"><CreditCard size={20} /></div><div><span>{manager ? 'OUTSTANDING RESIDENCE FEES' : 'YOUR OUTSTANDING BALANCE'}</span><b>₹{total.toLocaleString('en-IN')}</b></div><div className="fee-summary-note">{data.fees.filter((item) => item.status === 'paid').length} payment{data.fees.filter((item) => item.status === 'paid').length === 1 ? '' : 's'} recorded as paid</div></div>
    <div className="panel table-panel"><div className="table-toolbar"><div><span className="eyebrow">PAYMENT HISTORY</span><h2>{data.fees.length} fee {data.fees.length === 1 ? 'record' : 'records'}</h2></div>{manager && <button className="button button-primary button-small" onClick={() => onModal('fee')}><Plus size={15} /> Add fee</button>}</div>
      {data.fees.length ? <div className="table-scroll"><table><thead><tr>{manager && <th>RESIDENT</th>}<th>DESCRIPTION</th><th>AMOUNT</th><th>DUE DATE</th><th>STATUS</th>{manager && <th>UPDATE</th>}</tr></thead><tbody>{data.fees.map((fee) => <tr key={fee._id}>{manager && <td><div className="person-cell"><span className={`avatar avatar-small ${avatarTone(fullName(fee.student))}`}>{initials(fullName(fee.student))}</span>{fullName(fee.student)}</div></td>}<td><div className="table-primary">{fee.description}</div></td><td><b>₹{fee.amount.toLocaleString('en-IN')}</b></td><td>{dateLabel(fee.dueDate)}</td><td><Status value={fee.status} /></td>{manager && <td><select className="status-select" value={fee.status} onChange={(event) => onMutate(`/fees/${fee._id}/status`, { method: 'PATCH', body: { status: event.target.value } }, 'Fee status updated.')}><option value="pending">Pending</option><option value="paid">Paid</option><option value="overdue">Overdue</option></select></td>}</tr>)}</tbody></table></div> : <EmptyState title="No fees to show" text="Fee records will appear here when they’re added by the residence office." />}
    </div></div>;
}
