import { Router } from 'express';
import { asyncRoute, roles, manager } from '../middleware/routes.js';
import { register, login, logout, getCurrentUser } from '../controllers/authController.js';
import { events, getData } from '../controllers/dashboardController.js';
import { getRooms, createRoom, allocateRoom, assignRoom, transferRoom } from '../controllers/roomsController.js';
import { createTicket, updateTicket } from '../controllers/ticketsController.js';
import { createLeave, reviewLeave } from '../controllers/leavesController.js';
import { updateMenu } from '../controllers/menuController.js';
import { createFee, updateFeeStatus } from '../controllers/feesController.js';
import { createAnnouncement } from '../controllers/announcementsController.js';
import { markAttendance } from '../controllers/attendanceController.js';

const router = Router();

router.post('/auth/register', asyncRoute(register));
router.post('/auth/login', asyncRoute(login));
router.post('/auth/logout', logout);
router.get('/auth/me', getCurrentUser);
router.get('/events', events);
router.get('/data', asyncRoute(getData));
router.get('/rooms', roles('student', 'warden', 'admin'), asyncRoute(getRooms));
router.post('/rooms', manager, asyncRoute(createRoom));
router.post('/rooms/allocate', manager, asyncRoute(allocateRoom));
router.post('/rooms/:id/assign', manager, asyncRoute(assignRoom));
router.post('/rooms/:id/transfer', roles('admin'), asyncRoute(transferRoom));
router.post('/tickets', asyncRoute(createTicket));
router.patch('/tickets/:id', roles('admin', 'warden', 'staff'), asyncRoute(updateTicket));
router.post('/leaves', asyncRoute(createLeave));
router.patch('/leaves/:id/review', manager, asyncRoute(reviewLeave));
router.post('/menu', manager, asyncRoute(updateMenu));
router.post('/fees', manager, asyncRoute(createFee));
router.patch('/fees/:id/status', manager, asyncRoute(updateFeeStatus));
router.post('/announcements', manager, asyncRoute(createAnnouncement));
router.post('/attendance', manager, asyncRoute(markAttendance));

export default router;
