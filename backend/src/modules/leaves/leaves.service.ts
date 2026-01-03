import prisma from '../../config/database';
import { LeaveType, LeaveStatus, AttendanceStatus } from '@prisma/client';
import { calculateDaysBetween, getDateOnly } from '../../utils/helpers';

export interface CreateLeaveInput {
    type: LeaveType;
    startDate: Date;
    endDate: Date;
    reason?: string;
    attachmentUrl?: string;
}

export interface UpdateLeaveInput {
    status: LeaveStatus;
    remarks?: string;
}

export async function createLeave(employeeId: string, input: CreateLeaveInput) {
    const { type, startDate, endDate, reason, attachmentUrl } = input;

    const start = getDateOnly(startDate);
    const end = getDateOnly(endDate);

    if (start > end) {
        throw new Error('Start date must be before or equal to end date');
    }

    // Check for overlapping leave requests
    const existingLeave = await prisma.leave.findFirst({
        where: {
            employeeId,
            status: { not: LeaveStatus.REJECTED },
            OR: [
                {
                    startDate: { lte: end },
                    endDate: { gte: start }
                }
            ]
        }
    });

    if (existingLeave) {
        throw new Error('You already have a leave request for these dates');
    }

    const leave = await prisma.leave.create({
        data: {
            employeeId,
            type,
            startDate: start,
            endDate: end,
            reason,
            attachmentUrl,
            status: LeaveStatus.PENDING
        }
    });

    return leave;
}

export async function getMyLeaves(
    employeeId: string,
    status?: LeaveStatus,
    page: number = 1,
    limit: number = 20
) {
    const skip = (page - 1) * limit;

    const where: any = { employeeId };
    if (status) {
        where.status = status;
    }

    const [leaves, total] = await Promise.all([
        prisma.leave.findMany({
            where,
            skip,
            take: limit,
            orderBy: { createdAt: 'desc' }
        }),
        prisma.leave.count({ where })
    ]);

    return {
        leaves,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
}

export async function getAllLeaves(
    status?: LeaveStatus,
    department?: string,
    page: number = 1,
    limit: number = 20
) {
    const skip = (page - 1) * limit;

    const where: any = {};

    if (status) {
        where.status = status;
    }

    if (department) {
        where.employee = {
            department: { equals: department, mode: 'insensitive' }
        };
    }

    const [leaves, total] = await Promise.all([
        prisma.leave.findMany({
            where,
            skip,
            take: limit,
            include: {
                employee: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        department: true,
                        designation: true,
                        user: {
                            select: {
                                employeeId: true,
                                email: true
                            }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        }),
        prisma.leave.count({ where })
    ]);

    return {
        leaves,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
}

export async function getLeaveById(id: string) {
    const leave = await prisma.leave.findUnique({
        where: { id },
        include: {
            employee: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    department: true,
                    designation: true,
                    user: {
                        select: {
                            employeeId: true,
                            email: true
                        }
                    }
                }
            }
        }
    });

    if (!leave) {
        throw new Error('Leave request not found');
    }

    return leave;
}

export async function approveLeave(id: string, approvedBy: string, remarks?: string) {
    const leave = await prisma.leave.findUnique({
        where: { id }
    });

    if (!leave) {
        throw new Error('Leave request not found');
    }

    if (leave.status !== LeaveStatus.PENDING) {
        throw new Error('Leave request has already been processed');
    }

    // Update leave status
    const updatedLeave = await prisma.leave.update({
        where: { id },
        data: {
            status: LeaveStatus.APPROVED,
            approvedBy,
            remarks
        }
    });

    // Create attendance records for the leave days
    const start = new Date(leave.startDate);
    const end = new Date(leave.endDate);

    const current = new Date(start);
    while (current <= end) {
        // Skip weekends
        if (current.getDay() !== 0 && current.getDay() !== 6) {
            await prisma.attendance.upsert({
                where: {
                    employeeId_date: {
                        employeeId: leave.employeeId,
                        date: getDateOnly(current)
                    }
                },
                update: {
                    status: AttendanceStatus.LEAVE,
                    notes: `${leave.type} leave approved`
                },
                create: {
                    employeeId: leave.employeeId,
                    date: getDateOnly(current),
                    status: AttendanceStatus.LEAVE,
                    notes: `${leave.type} leave approved`
                }
            });
        }
        current.setDate(current.getDate() + 1);
    }

    return updatedLeave;
}

export async function rejectLeave(id: string, approvedBy: string, remarks?: string) {
    const leave = await prisma.leave.findUnique({
        where: { id }
    });

    if (!leave) {
        throw new Error('Leave request not found');
    }

    if (leave.status !== LeaveStatus.PENDING) {
        throw new Error('Leave request has already been processed');
    }

    const updatedLeave = await prisma.leave.update({
        where: { id },
        data: {
            status: LeaveStatus.REJECTED,
            approvedBy,
            remarks
        }
    });

    return updatedLeave;
}

export async function cancelLeave(id: string, employeeId: string) {
    const leave = await prisma.leave.findUnique({
        where: { id }
    });

    if (!leave) {
        throw new Error('Leave request not found');
    }

    if (leave.employeeId !== employeeId) {
        throw new Error('You can only cancel your own leave requests');
    }

    if (leave.status !== LeaveStatus.PENDING) {
        throw new Error('Only pending leave requests can be cancelled');
    }

    await prisma.leave.delete({
        where: { id }
    });

    return { message: 'Leave request cancelled successfully' };
}

export async function getLeaveBalance(employeeId: string, year: number) {
    const startOfYear = new Date(year, 0, 1);
    const endOfYear = new Date(year, 11, 31);

    const leaves = await prisma.leave.findMany({
        where: {
            employeeId,
            status: LeaveStatus.APPROVED,
            startDate: { gte: startOfYear },
            endDate: { lte: endOfYear }
        }
    });

    // Default leave balance per year
    const defaultBalance = {
        paid: 18,
        sick: 12,
        casual: 6,
        unpaid: 0 // Unlimited unpaid
    };

    const used = {
        paid: 0,
        sick: 0,
        casual: 0,
        unpaid: 0
    };

    leaves.forEach(leave => {
        const days = calculateDaysBetween(leave.startDate, leave.endDate);
        const type = leave.type.toLowerCase() as keyof typeof used;
        if (type in used) {
            used[type] += days;
        }
    });

    return {
        year,
        balance: {
            paid: defaultBalance.paid - used.paid,
            sick: defaultBalance.sick - used.sick,
            casual: defaultBalance.casual - used.casual
        },
        used,
        total: defaultBalance
    };
}
