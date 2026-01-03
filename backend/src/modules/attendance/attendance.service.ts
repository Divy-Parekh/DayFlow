import prisma from '../../config/database';
import { calculateWorkHours, getDateOnly } from '../../utils/helpers';

export async function checkIn(employeeId: string, notes?: string) {
    const today = getDateOnly();
    const checkInTime = new Date();

    // 1. Find or Create Daily Attendance Record
    let attendance = await prisma.attendance.findUnique({
        where: {
            employeeId_date: {
                employeeId,
                date: today
            }
        },
        include: { sessions: true }
    });

    if (!attendance) {
        attendance = await prisma.attendance.create({
            data: {
                employeeId,
                date: today,
                checkIn: checkInTime,
                status: 'PRESENT',
                notes
            },
            include: { sessions: true }
        });
    }

    // 2. Check if there is an open session (already checked in and not checked out)
    const openSession = attendance.sessions.find(s => !s.checkOut);
    if (openSession) {
        if (openSession.type === 'WORK') {
            throw new Error('You are already checked in.');
        } else {
            // If on break, end the break session and start a new work session? 
            // Or simply error out? User flow: "End Break" is basically "Check In" to work again.
            // Let's assume CheckIn acts as "End Break" if currently on break.
            // BUT, we should probably have explicit `endBreak`.
            // For now, let's just close the open break session if any, and start work.
            await prisma.attendanceSession.update({
                where: { id: openSession.id },
                data: {
                    checkOut: checkInTime,
                    duration: calculateWorkHours(openSession.checkIn, checkInTime)
                }
            });
        }
    }

    // 3. Create a new WORK session
    await prisma.attendanceSession.create({
        data: {
            attendanceId: attendance.id,
            checkIn: checkInTime,
            type: 'WORK'
        }
    });

    // 4. Update Main Attendance Status
    return await prisma.attendance.update({
        where: { id: attendance.id },
        data: { status: 'PRESENT', checkOut: null }, // checkOut null implies currently active
        include: { sessions: { orderBy: { checkIn: 'desc' } } }
    });
}

export async function checkOut(employeeId: string, notes?: string) {
    const today = getDateOnly();
    const checkOutTime = new Date();

    const attendance = await prisma.attendance.findUnique({
        where: {
            employeeId_date: {
                employeeId,
                date: today
            }
        },
        include: { sessions: true }
    });

    if (!attendance) {
        throw new Error('No attendance record found for today. Please check in first.');
    }

    // Find open session
    const openSession = attendance.sessions.find(s => !s.checkOut);
    if (!openSession) {
        throw new Error('You are already checked out.');
    }

    // Close the session
    const duration = calculateWorkHours(openSession.checkIn, checkOutTime);
    await prisma.attendanceSession.update({
        where: { id: openSession.id },
        data: {
            checkOut: checkOutTime,
            duration
        }
    });

    // Recalculate total work hours and break hours
    const allSessions = await prisma.attendanceSession.findMany({
        where: { attendanceId: attendance.id }
    });

    const totalWorkHours = allSessions
        .filter(s => s.type === 'WORK' && s.duration)
        .reduce((acc, curr) => acc + (curr.duration || 0), 0);

    const totalBreakHours = allSessions
        .filter(s => s.type === 'BREAK' && s.duration)
        .reduce((acc, curr) => acc + (curr.duration || 0), 0);

    // Update Attendance Record
    return await prisma.attendance.update({
        where: { id: attendance.id },
        data: {
            checkOut: checkOutTime,
            workHours: totalWorkHours,
            breakHours: totalBreakHours,
            status: totalWorkHours < 4 ? 'HALF_DAY' : 'PRESENT',
            notes: notes || attendance.notes
        },
        include: { sessions: { orderBy: { checkIn: 'desc' } } }
    });
}

export async function startBreak(employeeId: string) {
    const today = getDateOnly();
    const breakStartTime = new Date();

    const attendance = await prisma.attendance.findUnique({
        where: { employeeId_date: { employeeId, date: today } },
        include: { sessions: true }
    });

    if (!attendance) throw new Error('No attendance record found.');

    const openSession = attendance.sessions.find(s => !s.checkOut);
    if (!openSession) throw new Error('You are not checked in.');
    if (openSession.type === 'BREAK') throw new Error('You are already on a break.');

    // Close WORK session
    await prisma.attendanceSession.update({
        where: { id: openSession.id },
        data: {
            checkOut: breakStartTime,
            duration: calculateWorkHours(openSession.checkIn, breakStartTime)
        }
    });

    // Start BREAK session
    await prisma.attendanceSession.create({
        data: {
            attendanceId: attendance.id,
            checkIn: breakStartTime,
            type: 'BREAK'
        }
    });

    // Update status to imply "ON BREAK"? 
    // Prisma Status enum doesn't have BREAK. We can infer it from the open session type on frontend.
    // Or we update the main record?

    return await prisma.attendance.findUnique({
        where: { id: attendance.id },
        include: { sessions: { orderBy: { checkIn: 'desc' } } }
    });
}

// ... existing getMyAttendance, getTodayAttendance, etc. need to include sessions
export async function getTodayAttendance(employeeId: string) {
    const today = getDateOnly();

    const attendance = await prisma.attendance.findUnique({
        where: {
            employeeId_date: {
                employeeId,
                date: today
            }
        },
        include: {
            sessions: {
                orderBy: { checkIn: 'desc' }
            }
        }
    });

    return attendance;
}

export async function getAllAttendance(
    date?: Date,
    department?: string,
    page: number = 1,
    limit: number = 50
) {
    const skip = (page - 1) * limit;

    const where: any = {};

    if (date) {
        where.date = getDateOnly(date);
    }

    if (department) {
        where.employee = {
            department: { equals: department, mode: 'insensitive' }
        };
    }

    const [attendance, total] = await Promise.all([
        prisma.attendance.findMany({
            where,
            skip,
            take: limit,
            include: {
                sessions: true, // Include sessions for admin view
                employee: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        department: true,
                        designation: true,
                        user: {
                            select: {
                                employeeId: true
                            }
                        }
                    }
                }
            },
            orderBy: { date: 'desc' }
        }),
        prisma.attendance.count({ where })
    ]);

    return {
        attendance,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
}


export async function getMyAttendance(
    employeeId: string,
    startDate?: Date,
    endDate?: Date,
    page: number = 1,
    limit: number = 30
) {
    const skip = (page - 1) * limit;

    const where: any = { employeeId };

    if (startDate || endDate) {
        where.date = {};
        if (startDate) where.date.gte = getDateOnly(startDate);
        if (endDate) where.date.lte = getDateOnly(endDate);
    }

    const [attendance, total] = await Promise.all([
        prisma.attendance.findMany({
            where,
            skip,
            take: limit,
            orderBy: { date: 'desc' },
            include: { sessions: true }
        }),
        prisma.attendance.count({ where })
    ]);

    return {
        attendance,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
}

export async function getAttendanceSummary(employeeId: string, month: number, year: number) {
    // Keep existing implementation, it uses aggregated fields from Attendance model which are still valid.
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const attendance = await prisma.attendance.findMany({
        where: {
            employeeId,
            date: {
                gte: startDate,
                lte: endDate
            }
        }
    });

    const summary = {
        totalDays: attendance.length,
        present: attendance.filter(a => a.status === 'PRESENT').length,
        absent: attendance.filter(a => a.status === 'ABSENT').length,
        leave: attendance.filter(a => a.status === 'LEAVE').length,
        halfDay: attendance.filter(a => a.status === 'HALF_DAY').length,
        totalWorkHours: attendance.reduce((sum, a) => sum + (a.workHours || 0), 0),
        avgWorkHours: 0
    };

    summary.avgWorkHours = summary.totalDays > 0
        ? Math.round((summary.totalWorkHours / summary.present) * 100) / 100
        : 0;

    return summary;
}
