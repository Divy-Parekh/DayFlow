import { Response } from 'express';
import { z } from 'zod';
import * as salaryService from './salary.service';
import {
    successResponse,
    errorResponse,
    notFoundResponse
} from '../../utils/response';
import { AuthRequest } from '../../middlewares/auth.middleware';

const salarySchema = z.object({
    monthlyWage: z.number().positive('Monthly wage must be positive'),
    components: z.object({
        basic: z.number().optional(),
        hra: z.number().optional(),
        da: z.number().optional(),
        specialAllowance: z.number().optional(),
        bonus: z.number().optional()
    }).optional(),
    pfRate: z.number().min(0).max(100).optional(),
    taxDeduction: z.number().min(0).optional()
});

const updateSalarySchema = salarySchema.partial();

export async function getMySalary(req: AuthRequest, res: Response): Promise<void> {
    try {
        if (!req.user?.dbEmployeeId) {
            errorResponse(res, 'Employee profile not found');
            return;
        }

        const salary = await salaryService.getMySalary(req.user.dbEmployeeId);

        if (!salary) {
            successResponse(res, 'Salary not configured yet', null);
            return;
        }

        successResponse(res, 'Salary retrieved successfully', salary);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to get salary';
        errorResponse(res, message);
    }
}

export async function getMyPayslip(req: AuthRequest, res: Response): Promise<void> {
    try {
        if (!req.user?.dbEmployeeId) {
            errorResponse(res, 'Employee profile not found');
            return;
        }

        const now = new Date();
        const month = parseInt(req.query.month as string) || now.getMonth() + 1;
        const year = parseInt(req.query.year as string) || now.getFullYear();

        const payslip = await salaryService.calculatePayslip(req.user.dbEmployeeId, month, year);
        successResponse(res, 'Payslip generated successfully', payslip);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to generate payslip';
        if (message.includes('Salary not configured')) {
            notFoundResponse(res, message);
        } else {
            errorResponse(res, message);
        }
    }
}

export async function getSalaryByEmployeeId(req: AuthRequest, res: Response): Promise<void> {
    try {
        const { empId } = req.params;
        const result = await salaryService.getSalaryByEmployeeId(empId);
        successResponse(res, 'Salary retrieved successfully', result);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to get salary';
        if (message === 'Employee not found') {
            notFoundResponse(res, message);
        } else {
            errorResponse(res, message);
        }
    }
}

export async function createOrUpdateSalary(req: AuthRequest, res: Response): Promise<void> {
    try {
        const { empId } = req.params;
        const validation = salarySchema.safeParse(req.body);

        if (!validation.success) {
            errorResponse(res, 'Validation failed', 400, validation.error.errors[0].message);
            return;
        }

        const salary = await salaryService.createOrUpdateSalary(empId, validation.data);
        successResponse(res, 'Salary updated successfully', salary);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to update salary';
        errorResponse(res, message);
    }
}

export async function getPayslipByEmployeeId(req: AuthRequest, res: Response): Promise<void> {
    try {
        const { empId } = req.params;
        const now = new Date();
        const month = parseInt(req.query.month as string) || now.getMonth() + 1;
        const year = parseInt(req.query.year as string) || now.getFullYear();

        const payslip = await salaryService.calculatePayslip(empId, month, year);
        successResponse(res, 'Payslip generated successfully', payslip);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to generate payslip';
        errorResponse(res, message);
    }
}

export async function getAllSalaries(req: AuthRequest, res: Response): Promise<void> {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;

        const result = await salaryService.getAllSalaries(page, limit);
        successResponse(res, 'All salaries retrieved successfully', result);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to get salaries';
        errorResponse(res, message);
    }
}
