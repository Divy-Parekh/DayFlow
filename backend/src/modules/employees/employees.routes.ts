import { Router } from 'express';
import * as employeesController from './employees.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { adminOnly, adminOrHR } from '../../middlewares/rbac.middleware';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// Admin/HR can view all employees
router.get('/', adminOrHR, employeesController.getAllEmployees);

// Get departments list
router.get('/departments', adminOrHR, employeesController.getDepartments);

// Only Admin can create employees
router.post('/', adminOnly, employeesController.createEmployee);

// Authenticated users can view specific employee (permission logic in controller)
router.get('/:id', employeesController.getEmployeeById);

// Authenticated users can update (permission logic in controller)
router.put('/:id', employeesController.updateEmployee);

// Only Admin can delete employees
router.delete('/:id', adminOnly, employeesController.deleteEmployee);

export default router;
