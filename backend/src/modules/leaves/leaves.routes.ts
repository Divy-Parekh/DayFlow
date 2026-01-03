import { Router } from 'express';
import * as leavesController from './leaves.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { adminOrHR, allRoles } from '../../middlewares/rbac.middleware';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// Employee routes
router.post('/', allRoles, leavesController.createLeave);
router.get('/me', allRoles, leavesController.getMyLeaves);
router.get('/me/balance', allRoles, leavesController.getLeaveBalance);
router.delete('/:id', allRoles, leavesController.cancelLeave);

// Admin/HR routes
router.get('/all', adminOrHR, leavesController.getAllLeaves);
router.get('/:id', adminOrHR, leavesController.getLeaveById);
router.put('/:id/approve', adminOrHR, leavesController.approveLeave);
router.put('/:id/reject', adminOrHR, leavesController.rejectLeave);

export default router;
