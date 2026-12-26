import { ClipboardCheck } from 'lucide-react';
import { initials, dateLabel, fullName, avatarTone } from '../utils/format.js';
import { Status } from '../components/Status.jsx';
import { EmptyState } from '../components/EmptyState.jsx';

export function AttendancePage({ data, user }) {
  const manager = ['admin', 'warden'].includes(user.role);
  const todayRows = data.attendance.filter((item) => new Date(item.date).toDateString() === new Date().toDateString());
  const present = todayRows.filter((item) => item.status === 'present').length;
  return <div className="section-stack"><div className="summary-strip"><div><span>RECORDS SHOWN</span><b>{data.attendance.length}</b></div><div><span>TODAY PRESENT</span><b className="green-text">{present}</b></div><div><span>TODAY ABSENT / LATE</span><b className="orange-text">{todayRows.filter((item) => item.status !== 'present').length}</b></div></div>
    <div className="panel table-panel"><div className="table-toolbar"><div><span className="eyebrow">RESIDENCE CHECK-IN</span><h2>{manager ? 'Attendance log' : 'My attendance'}</h2></div>{manager && <span className="today-chip">{dateLabel(new Date())}</span>}</div>
      {data.attendance.length ? <div className="table-scroll"><table><thead><tr>{manager && <th>RESIDENT</th>}<th>DATE</th><th>CHECK-IN STATUS</th><th>NOTE</th>{manager && <th>RECORDED BY</th>}</tr></thead><tbody>{data.attendance.map((item) => <tr key={item._id}>{manager && <td><div className="person-cell"><span className={`avatar avatar-small ${avatarTone(fullName(item.student))}`}>{initials(fullName(item.student))}</span>{fullName(item.student)}</div></td>}<td>{dateLabel(item.date)}</td><td><Status value={item.status} /></td><td>{item.note || '—'}</td>{manager && <td>{fullName(item.markedBy)}</td>}</tr>)}</tbody></table></div> : <EmptyState title="No attendance records yet" text={manager ? 'Mark today’s attendance to start a clear residence check-in record.' : 'Your check-in history will appear here.'} />}
    </div>{manager && <div className="info-note"><ClipboardCheck size={17} /><span>Mark or update attendance by resident and date using the action above. A student has one record per day.</span></div>}</div>;
}
