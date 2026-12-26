import { Overview } from './Overview.jsx';
import { Rooms } from './Rooms.jsx';
import { Repairs } from './Repairs.jsx';
import { Leaves } from './Leaves.jsx';
import { Dining } from './Dining.jsx';
import { Fees } from './Fees.jsx';
import { AttendancePage } from './AttendancePage.jsx';
import { Notices } from './Notices.jsx';
import { People } from './People.jsx';

export function PageContent({ page, user, data, onMutate, onModal, onNavigate }) {
  if (page === 'overview') return <Overview user={user} data={data} onNavigate={onNavigate} />;
  if (page === 'rooms') return <Rooms data={data} user={user} onModal={onModal} />;
  if (page === 'repairs') return <Repairs data={data} user={user} onMutate={onMutate} />;
  if (page === 'leave') return <Leaves data={data} user={user} onMutate={onMutate} />;
  if (page === 'dining') return <Dining data={data} user={user} />;
  if (page === 'fees') return <Fees data={data} user={user} onMutate={onMutate} onModal={onModal} />;
  if (page === 'attendance') return <AttendancePage data={data} user={user} />;
  if (page === 'notices') return <Notices data={data} />;
  return <People data={data} />;
}
