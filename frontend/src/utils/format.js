

export const initials = (name = '') => name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

export const dateLabel = (value, options = { month: 'short', day: 'numeric', year: 'numeric' }) =>
  value ? new Date(value).toLocaleDateString('en-US', options) : '—';

export const today = () => new Date().toISOString().slice(0, 10);

export const fullName = (record) => record?.name || '—';

export const pretty = (value = '') => value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

export const avatarTone = (name = '') => ['lilac', 'mint', 'peach', 'blue'][name.charCodeAt(0) % 4];

export function roomFor(rooms, userId) {
  return rooms.find((room) => room.residents.some((resident) => (resident._id || resident.id) === userId));
}

export function mealShort(meal) { return ({ breakfast: '8:00', lunch: '12:30', snacks: '4:30', dinner: '7:30' })[meal] || '—'; }
