import { Router } from 'express';
import * as salaryController from './salary.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { adminOnly, allRoles } from '../../middlewares/rbac.middleware';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// Employee routes - view own salary
router.get('/me', allRoles, salaryController.getMySalary);
router.get('/me/payslip', allRoles, salaryController.getMyPayslip);

// Admin routes
router.get('/all', adminOnly, salaryController.getAllSalaries);
router.get('/:empId', adminOnly, salaryController.getSalaryByEmployeeId);
router.put('/:empId', adminOnly, salaryController.createOrUpdateSalary);
router.get('/:empId/payslip', adminOnly, salaryController.getPayslipByEmployeeId);

export default router;
