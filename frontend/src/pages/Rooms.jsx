import { BedDouble, Plus, ShieldCheck } from 'lucide-react';
import { initials, avatarTone } from '../utils/format.js';
import { EmptyState } from '../components/EmptyState.jsx';

export function Rooms({ data, user, onModal }) {
  const students = data.users.filter((person) => person.role === 'student');
  const manager = user.role === 'admin' || user.role === 'warden';
  const occupied = data.rooms.reduce((total, room) => total + room.residents.length, 0);
  const allocatedIds = new Set(data.rooms.flatMap((room) => room.residents.map((person) => person._id)));
  const unassigned = students.filter((student) => !allocatedIds.has(student.id));
  return <div className="section-stack">
    <div className="summary-strip"><div><span>ROOMS</span><b>{data.rooms.length}</b></div><div><span>BEDS IN USE</span><b>{occupied} <small>/ {data.rooms.reduce((total, room) => total + room.capacity, 0)}</small></b></div><div><span>AVAILABLE</span><b className="green-text">{data.rooms.reduce((total, room) => total + room.capacity - room.residents.length, 0)}</b></div></div>
    {manager && unassigned.length > 0 && <div className="allocation-bar"><div><span className="eyebrow">SMART ALLOCATION</span><b>{unassigned.length} student{unassigned.length === 1 ? '' : 's'} without a room</b></div><button className="button button-primary button-small" onClick={() => onModal('allocate')}><BedDouble size={15} /> Auto-allocate</button></div>}
    {!data.rooms.length ? <EmptyState title="No rooms added yet" text="Add rooms to start managing bed occupancy and student assignments." /> : <div className="room-grid">{data.rooms.map((room) => <article className="room-card" key={room._id}><div className="room-card-top"><div className="room-card-icon"><BedDouble size={19} /></div><span className={room.residents.length >= room.capacity ? 'room-full' : 'room-open'}><i />{room.residents.length >= room.capacity ? 'FULL' : `${room.capacity - room.residents.length} OPEN`}</span></div><span className="room-block">{room.block} · Floor {room.floor}</span><h3>Room {room.number}</h3><div className="bed-slots">{Array.from({ length: room.capacity }, (_, index) => <span key={index} className={index < room.residents.length ? 'bed-filled' : ''}><BedDouble size={14} /></span>)}</div><div className="resident-list">{room.residents.map((person) => <div className="resident-chip" key={person._id}><span className={`avatar avatar-small ${avatarTone(person.name)}`}>{initials(person.name)}</span><span>{person.name}</span>{user.role === 'admin' && <button className="resident-move" aria-label={`Move ${person.name} to another room`} onClick={() => onModal(`move:${room._id}:${person._id}`)}>Move</button>}</div>)}{room.residents.length === 0 && <span className="empty-bed-label">No residents assigned</span>}</div>{manager && room.residents.length < room.capacity && <button className="room-assign" onClick={() => onModal(`assign:${room._id}`)}><Plus size={14} /> Assign a student</button>}</article>)}</div>}
    {manager && <div className="info-note"><ShieldCheck size={17} /><span>Room assignments are capped at each room’s listed capacity. A student can only be assigned to one room.</span></div>}
  </div>;
}
