import { Response } from 'express';
import { z } from 'zod';
import { LeaveStatus, LeaveType } from '@prisma/client';
import * as leavesService from './leaves.service';
import {
    successResponse,
    errorResponse,
    createdResponse,
    notFoundResponse
} from '../../utils/response';
import { AuthRequest } from '../../middlewares/auth.middleware';

const createLeaveSchema = z.object({
    type: z.enum(['PAID', 'SICK', 'UNPAID', 'CASUAL']),
    startDate: z.string().transform(str => new Date(str)),
    endDate: z.string().transform(str => new Date(str)),
    reason: z.string().optional(),
    attachmentUrl: z.string().optional()
});

const updateLeaveSchema = z.object({
    remarks: z.string().optional()
});

export async function createLeave(req: AuthRequest, res: Response): Promise<void> {
    try {
        if (!req.user?.dbEmployeeId) {
            errorResponse(res, 'Employee profile not found');
            return;
        }

        const validation = createLeaveSchema.safeParse(req.body);

        if (!validation.success) {
            errorResponse(res, 'Validation failed', 400, validation.error.errors[0].message);
            return;
        }

        const leave = await leavesService.createLeave(req.user.dbEmployeeId, {
            ...validation.data,
            type: validation.data.type as LeaveType
        });

        createdResponse(res, 'Leave request submitted successfully', leave);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to create leave request';
        errorResponse(res, message);
    }
}

export async function getMyLeaves(req: AuthRequest, res: Response): Promise<void> {
    try {
        if (!req.user?.dbEmployeeId) {
            errorResponse(res, 'Employee profile not found');
            return;
        }

        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const status = req.query.status as LeaveStatus | undefined;

        const result = await leavesService.getMyLeaves(
            req.user.dbEmployeeId,
            status,
            page,
            limit
        );

        successResponse(res, 'Leaves retrieved successfully', result);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to get leaves';
        errorResponse(res, message);
    }
}

export async function getAllLeaves(req: AuthRequest, res: Response): Promise<void> {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const status = req.query.status as LeaveStatus | undefined;
        const department = req.query.department as string;

        const result = await leavesService.getAllLeaves(status, department, page, limit);
        successResponse(res, 'All leaves retrieved successfully', result);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to get leaves';
        errorResponse(res, message);
    }
}

export async function getLeaveById(req: AuthRequest, res: Response): Promise<void> {
    try {
        const { id } = req.params;
        const leave = await leavesService.getLeaveById(id);
        successResponse(res, 'Leave retrieved successfully', leave);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to get leave';
        if (message === 'Leave request not found') {
            notFoundResponse(res, message);
        } else {
            errorResponse(res, message);
        }
    }
}

export async function approveLeave(req: AuthRequest, res: Response): Promise<void> {
    try {
        if (!req.user) {
            errorResponse(res, 'Not authenticated');
            return;
        }

        const { id } = req.params;
        const validation = updateLeaveSchema.safeParse(req.body);
        const remarks = validation.success ? validation.data.remarks : undefined;

        const leave = await leavesService.approveLeave(id, req.user.userId, remarks);
        successResponse(res, 'Leave approved successfully', leave);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to approve leave';
        errorResponse(res, message);
    }
}

export async function rejectLeave(req: AuthRequest, res: Response): Promise<void> {
    try {
        if (!req.user) {
            errorResponse(res, 'Not authenticated');
            return;
        }

        const { id } = req.params;
        const validation = updateLeaveSchema.safeParse(req.body);
        const remarks = validation.success ? validation.data.remarks : undefined;

        const leave = await leavesService.rejectLeave(id, req.user.userId, remarks);
        successResponse(res, 'Leave rejected successfully', leave);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to reject leave';
        errorResponse(res, message);
    }
}

export async function cancelLeave(req: AuthRequest, res: Response): Promise<void> {
    try {
        if (!req.user?.dbEmployeeId) {
            errorResponse(res, 'Employee profile not found');
            return;
        }

        const { id } = req.params;
        await leavesService.cancelLeave(id, req.user.dbEmployeeId);
        successResponse(res, 'Leave cancelled successfully');
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to cancel leave';
        errorResponse(res, message);
    }
}

export async function getLeaveBalance(req: AuthRequest, res: Response): Promise<void> {
    try {
        if (!req.user?.dbEmployeeId) {
            errorResponse(res, 'Employee profile not found');
            return;
        }

        const year = parseInt(req.query.year as string) || new Date().getFullYear();
        const balance = await leavesService.getLeaveBalance(req.user.dbEmployeeId, year);
        successResponse(res, 'Leave balance retrieved successfully', balance);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to get leave balance';
        errorResponse(res, message);
    }
}
