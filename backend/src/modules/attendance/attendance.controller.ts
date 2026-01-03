// attendance.controller.ts
import { Request, Response, NextFunction } from 'express';
import * as attendanceService from './attendance.service';
import { successResponse } from '../../utils/response';
import { AuthRequest } from '../../middlewares/auth.middleware';

export const checkIn = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { dbEmployeeId } = (req as AuthRequest).user!;
        const { notes } = req.body;

        if (!dbEmployeeId) throw new Error('Employee profile not found');

        const attendance = await attendanceService.checkIn(dbEmployeeId, notes);
        successResponse(res, 'Checked in successfully', attendance);
    } catch (error) {
        next(error);
    }
};

export const checkOut = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { dbEmployeeId } = (req as AuthRequest).user!;
        const { notes } = req.body;

        if (!dbEmployeeId) throw new Error('Employee profile not found');

        const attendance = await attendanceService.checkOut(dbEmployeeId, notes);
        successResponse(res, 'Checked out successfully', attendance);
    } catch (error) {
        next(error);
    }
};

export const startBreak = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { dbEmployeeId } = (req as AuthRequest).user!;
        if (!dbEmployeeId) throw new Error('Employee profile not found');

        const attendance = await attendanceService.startBreak(dbEmployeeId);
        successResponse(res, 'Break started', attendance);
    } catch (error) {
        next(error);
    }
};

export const getMyAttendance = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { dbEmployeeId } = (req as AuthRequest).user!;
        const { startDate, endDate, page, limit } = req.query;

        if (!dbEmployeeId) throw new Error('Employee profile not found');

        const result = await attendanceService.getMyAttendance(
            dbEmployeeId,
            startDate ? new Date(startDate as string) : undefined,
            endDate ? new Date(endDate as string) : undefined,
            Number(page) || 1,
            Number(limit) || 30
        );

        successResponse(res, 'Attendance history retrieved', result);
    } catch (error) {
        next(error);
    }
};

export const getTodayAttendance = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { dbEmployeeId } = (req as AuthRequest).user!;
        if (!dbEmployeeId) throw new Error('Employee profile not found');

        const result = await attendanceService.getTodayAttendance(dbEmployeeId);
        successResponse(res, 'Today\'s attendance retrieved', result);
    } catch (error) {
        next(error);
    }
};

export const getAttendanceSummary = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { dbEmployeeId } = (req as AuthRequest).user!;
        // Default to current month/year if not provided
        const month = Number(req.query.month) || new Date().getMonth() + 1;
        const year = Number(req.query.year) || new Date().getFullYear();

        if (!dbEmployeeId) throw new Error('Employee profile not found');

        const result = await attendanceService.getAttendanceSummary(dbEmployeeId, month, year);
        successResponse(res, 'Attendance summary retrieved', result);
    } catch (error) {
        next(error);
    }
};

export const getAllAttendance = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { date, department, page, limit } = req.query;

        const result = await attendanceService.getAllAttendance(
            date ? new Date(date as string) : undefined,
            department as string,
            Number(page) || 1,
            Number(limit) || 50
        );

        successResponse(res, 'All attendance records retrieved', result);
    } catch (error) {
        next(error);
    }
};
