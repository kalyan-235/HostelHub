import { useEffect, useRef, useState } from 'react';
import { Send, X } from 'lucide-react';
import { today } from '../utils/format.js';

export function Modal({ type, user, data, onClose, onSubmit }) {
  const isAssign = type.startsWith('assign:');
  const isMove = type.startsWith('move:');
  const [, sourceRoomId, movingStudentId] = isMove ? type.split(':') : [];
  const sourceRoom = isMove ? data.rooms.find((room) => room._id === sourceRoomId) : null;
  const movingStudent = sourceRoom?.residents.find((person) => person._id === movingStudentId);
  const availableRooms = isMove ? data.rooms.filter((room) => room._id !== sourceRoomId && room.residents.length < room.capacity) : [];
  const titleMap = { room: 'Add a room', ticket: 'New maintenance request', leave: 'Request time away', menu: 'Update the dining menu', fee: 'Add a residence fee', attendance: 'Mark attendance', announcement: 'New announcement' };
  const title = isMove ? 'Move a resident' : isAssign ? 'Assign a resident' : titleMap[type] || 'New record';
  const students = data.users.filter((person) => person.role === 'student');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const modalRef = useRef(null);
  useEffect(() => {
    const previousFocus = document.activeElement;
    const dialog = modalRef.current;
    dialog?.querySelector('input, select, textarea, button')?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab' || !dialog) return;
      const focusable = [...dialog.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [href]')];
      if (!focusable.length) return;
      if (event.shiftKey && document.activeElement === focusable[0]) {
        event.preventDefault();
        focusable[focusable.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === focusable[focusable.length - 1]) {
        event.preventDefault();
        focusable[0].focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus();
    };
  }, []);
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    const fields = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      let path;
      let method = 'POST';
      let body = fields;
      if (isMove) {
        path = `/rooms/${sourceRoomId}/transfer`;
        body.studentId = movingStudentId;
      } else if (isAssign) path = `/rooms/${type.split(':')[1]}/assign`;
      else if (type === 'room') path = '/rooms';
      else if (type === 'allocate') path = '/rooms/allocate';
      else if (type === 'ticket') path = '/tickets';
      else if (type === 'leave') path = '/leaves';
      else if (type === 'menu') {
        path = '/menu';
        body.items = fields.items.split(',').map((item) => item.trim()).filter(Boolean);
      } else if (type === 'fee') {
        path = '/fees';
        body.studentId = fields.studentId;
      } else if (type === 'attendance') path = '/attendance';
      else if (type === 'announcement') {
        path = '/announcements';
        body.urgent = fields.urgent === 'on';
      }
      if (type === 'attendance' && !body.date) body.date = today();
      const saved = await onSubmit(path, { method, body }, 'Your changes are saved.');
      if (!saved) setBusy(false);
    } catch (reason) {
      setError(reason.message);
      setBusy(false);
    }
  };
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section ref={modalRef} className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-heading"><div><span className="eyebrow">RESIDENCE WORKSPACE</span><h2 id="modal-title">{title}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button></div>
    <form className="modal-form" onSubmit={submit}>
      {type === 'room' && <><div className="form-two"><label>Room number<input name="number" required maxLength="20" placeholder="e.g. 306" /></label><label>Block / building<input name="block" required maxLength="40" placeholder="e.g. Maple Hall" /></label></div><div className="form-two"><label>Floor<input name="floor" type="number" min="0" max="100" defaultValue="1" required /></label><label>Bed capacity<input name="capacity" type="number" min="1" max="12" defaultValue="2" required /></label></div></>}
      {(isAssign || type === 'allocate') && <label>Choose student<select name="studentId" required defaultValue=""><option value="" disabled>Select a resident…</option>{students.filter((student) => !data.rooms.some((room) => room.residents.some((resident) => resident._id === student.id))).map((student) => <option key={student.id} value={student.id}>{student.name}{student.studentId ? ` · ${student.studentId}` : ''}</option>)}</select></label>}
      {isMove && <><p className="move-description">{movingStudent?.name || 'Resident'} · {sourceRoom ? `${sourceRoom.block}, Room ${sourceRoom.number}` : 'Current room'}</p>{availableRooms.length ? <label>Move to<select name="destinationRoomId" required defaultValue=""><option value="" disabled>Select a room with an available bed…</option>{availableRooms.map((room) => <option key={room._id} value={room._id}>{room.block} · Room {room.number} ({room.capacity - room.residents.length} available)</option>)}</select></label> : <div className="form-error">No other rooms have an available bed.</div>}</>}
      {type === 'ticket' && <><label>What needs attention?<input name="title" required minLength="3" maxLength="120" placeholder="e.g. Shower drain is blocked" /></label><div className="form-two"><label>Category<select name="category" defaultValue="plumbing"><option value="plumbing">Plumbing</option><option value="electrical">Electrical</option><option value="cleaning">Cleaning</option><option value="furniture">Furniture</option><option value="other">Other</option></select></label><label>Priority<select name="priority" defaultValue="normal"><option value="low">Low</option><option value="normal">Normal</option><option value="urgent">Urgent</option></select></label></div><label>Tell us a little more<textarea name="description" rows="4" required minLength="5" maxLength="1000" placeholder="What happened? Where should our team look?" /></label></>}
      {type === 'leave' && <><label>Where are you going?<input name="destination" required minLength="2" maxLength="120" placeholder="Destination" /></label><label>Reason for leave<textarea name="reason" required minLength="5" maxLength="500" rows="3" placeholder="A short note for your warden" /></label><div className="form-two"><label>Leaving on<input name="startDate" type="date" min={today()} required /></label><label>Returning on<input name="endDate" type="date" min={today()} required /></label></div></>}
      {type === 'menu' && <><div className="form-two"><label>Date<input name="date" type="date" defaultValue={today()} required /></label><label>Meal<select name="meal" defaultValue="breakfast"><option value="breakfast">Breakfast</option><option value="lunch">Lunch</option><option value="snacks">Snacks</option><option value="dinner">Dinner</option></select></label></div><label>Menu items <span className="optional">SEPARATE WITH COMMAS</span><textarea name="items" rows="3" required placeholder="Masala dosa, coconut chutney, fresh fruit" /></label><label>Note <span className="optional">OPTIONAL</span><input name="note" maxLength="250" placeholder="Allergens, substitutions, or other details" /></label></>}
      {type === 'fee' && <><label>Resident<select name="studentId" required defaultValue=""><option value="" disabled>Select a student…</option>{students.map((student) => <option key={student.id} value={student.id}>{student.name}{student.studentId ? ` · ${student.studentId}` : ''}</option>)}</select></label><label>Fee description<input name="description" required minLength="2" maxLength="120" placeholder="e.g. February residence fee" /></label><div className="form-two"><label>Amount (₹)<input name="amount" type="number" min="1" max="10000000" step="0.01" required placeholder="12500" /></label><label>Due date<input name="dueDate" type="date" required /></label></div></>}
      {type === 'attendance' && <><label>Student<select name="studentId" required defaultValue=""><option value="" disabled>Select a student…</option>{students.map((student) => <option key={student.id} value={student.id}>{student.name}{student.studentId ? ` · ${student.studentId}` : ''}</option>)}</select></label><div className="form-two"><label>Date<input name="date" type="date" defaultValue={today()} required /></label><label>Check-in status<select name="status" defaultValue="present"><option value="present">Present</option><option value="late">Late</option><option value="absent">Absent</option></select></label></div><label>Note <span className="optional">OPTIONAL</span><input name="note" maxLength="200" placeholder="Optional check-in note" /></label></>}
      {type === 'announcement' && <><label>Headline<input name="title" required minLength="3" maxLength="120" placeholder="What should residents know?" /></label><label>Message<textarea name="message" rows="4" required minLength="3" maxLength="1500" placeholder="Share the details…" /></label><label>Who should see this?<select name="audience" defaultValue="all"><option value="all">Everyone</option><option value="students">Students</option><option value="staff">Residence staff</option></select></label><label className="checkbox-label"><input name="urgent" type="checkbox" /> Mark as an urgent announcement</label></>}
      {error && <div className="form-error">{error}</div>}
      <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={busy || (isMove && !availableRooms.length)}>{busy ? 'Saving…' : 'Save changes'}<Send size={15} /></button></div>
    </form>
  </section></div>;
}
