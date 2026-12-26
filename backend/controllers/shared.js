import { z } from 'zod';

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid record ID');
export const body = (schema) => (value) => schema.parse(value);

export const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  studentId: user.studentId,
  phone: user.phone
});

export const eventClients = new Set();
export function publishUpdate() {
  for (const response of eventClients) response.write('event: refresh\ndata: {}\n\n');
}
