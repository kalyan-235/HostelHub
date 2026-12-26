import { useState } from 'react';
import { Search } from 'lucide-react';
import { initials, pretty, avatarTone } from '../utils/format.js';
import { EmptyState } from '../components/EmptyState.jsx';

export function People({ data }) {
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const people = data.users.filter((person) => [person.name, person.email, person.studentId, person.role].some((value) => value?.toLowerCase().includes(term)));
  return <div className="panel table-panel"><div className="table-toolbar"><div><span className="eyebrow">RESIDENCE DIRECTORY</span><h2>{people.length} {people.length === 1 ? 'person' : 'people'}{term ? ' found' : ''}</h2></div><label className="search-field"><Search size={17} /><input type="search" aria-label="Search people" placeholder="Search people..." value={query} onChange={(event) => setQuery(event.target.value)} /></label></div>{people.length ? <div className="table-scroll"><table><thead><tr><th>NAME</th><th>STUDENT ID</th><th>EMAIL</th><th>ROLE</th></tr></thead><tbody>{people.map((person) => <tr key={person.id}><td><div className="person-cell"><span className={`avatar avatar-small ${avatarTone(person.name)}`}>{initials(person.name)}</span><span>{person.name}</span></div></td><td>{person.studentId || '—'}</td><td>{person.email}</td><td><span className="role-tag">{pretty(person.role)}</span></td></tr>)}</tbody></table></div> : <EmptyState title="No residents found" text={term ? 'Try another name, email, student ID, or role.' : 'Student and repair staff accounts will appear in this directory.'} />}</div>;
}
