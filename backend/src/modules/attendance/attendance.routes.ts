import { Router } from 'express';
import * as attendanceController from './attendance.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { rbacMiddleware as authorize } from '../../middlewares/rbac.middleware';

const router = Router();

router.use(authMiddleware);

// Employee actions
router.post('/check-in', attendanceController.checkIn);
router.post('/check-out', attendanceController.checkOut);
router.post('/break', attendanceController.startBreak); // New route
router.get('/me', attendanceController.getMyAttendance);
router.get('/me/today', attendanceController.getTodayAttendance);
router.get('/me/summary', attendanceController.getAttendanceSummary);

// Admin/HR actions
router.get('/all', authorize(['ADMIN', 'HR']), attendanceController.getAllAttendance);

export default router;
