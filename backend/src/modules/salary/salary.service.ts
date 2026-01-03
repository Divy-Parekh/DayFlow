import prisma from '../../config/database';
import { getWorkingDaysInMonth } from '../../utils/helpers';

export interface SalaryComponents {
    basic?: number;
    hra?: number;
    da?: number;
    specialAllowance?: number;
    bonus?: number;
    [key: string]: number | undefined;
}

export interface CreateSalaryInput {
    monthlyWage: number;
    components?: SalaryComponents;
    pfRate?: number;
    taxDeduction?: number;
}

export interface UpdateSalaryInput {
    monthlyWage?: number;
    components?: SalaryComponents;
    pfRate?: number;
    taxDeduction?: number;
}

export async function getMySalary(employeeId: string) {
    const salary = await prisma.salary.findUnique({
        where: { employeeId },
        include: {
            employee: {
                select: {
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
        }
    });

    if (!salary) {
        return null;
    }

    return salary;
}

export async function getSalaryByEmployeeId(employeeId: string) {
    const employee = await prisma.employee.findUnique({
        where: { id: employeeId },
        include: {
            salary: true,
            user: {
                select: {
                    employeeId: true,
                    email: true
                }
            }
        }
    });

    if (!employee) {
        throw new Error('Employee not found');
    }

    return {
        employee: {
            id: employee.id,
            firstName: employee.firstName,
            lastName: employee.lastName,
            department: employee.department,
            designation: employee.designation,
            employeeId: employee.user.employeeId,
            email: employee.user.email
        },
        salary: employee.salary
    };
}

export async function createOrUpdateSalary(employeeId: string, input: CreateSalaryInput) {
    const { monthlyWage, components, pfRate, taxDeduction } = input;
    const yearlyWage = monthlyWage * 12;

    const employee = await prisma.employee.findUnique({
        where: { id: employeeId }
    });

    if (!employee) {
        throw new Error('Employee not found');
    }

    const salary = await prisma.salary.upsert({
        where: { employeeId },
        update: {
            monthlyWage,
            yearlyWage,
            components: components as any,
            pfRate,
            taxDeduction
        },
        create: {
            employeeId,
            monthlyWage,
            yearlyWage,
            components: components as any,
            pfRate,
            taxDeduction
        }
    });

    return salary;
}

export async function updateSalary(employeeId: string, input: UpdateSalaryInput) {
    const existingSalary = await prisma.salary.findUnique({
        where: { employeeId }
    });

    if (!existingSalary) {
        throw new Error('Salary record not found. Create one first.');
    }

    const monthlyWage = input.monthlyWage ?? existingSalary.monthlyWage;
    const yearlyWage = monthlyWage * 12;

    const salary = await prisma.salary.update({
        where: { employeeId },
        data: {
            monthlyWage,
            yearlyWage,
            components: input.components ? (input.components as any) : undefined,
            pfRate: input.pfRate,
            taxDeduction: input.taxDeduction
        }
    });

    return salary;
}

export async function calculatePayslip(employeeId: string, month: number, year: number) {
    const salary = await prisma.salary.findUnique({
        where: { employeeId },
        include: {
            employee: {
                select: {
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
        }
    });

    if (!salary) {
        throw new Error('Salary not configured for this employee');
    }

    // Get attendance for the month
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

    const workingDays = getWorkingDaysInMonth(year, month - 1);
    const presentDays = attendance.filter(a => a.status === 'PRESENT').length;
    const leaveDays = attendance.filter(a => a.status === 'LEAVE').length;
    const halfDays = attendance.filter(a => a.status === 'HALF_DAY').length;
    const absentDays = workingDays - presentDays - leaveDays - halfDays;

    // Calculate payable days
    const payableDays = presentDays + leaveDays + (halfDays * 0.5);

    // Per day salary
    const perDaySalary = salary.monthlyWage / workingDays;

    // Gross salary for this month
    const grossSalary = Math.round(perDaySalary * payableDays);

    // Deductions
    const pfDeduction = salary.pfRate ? Math.round((grossSalary * salary.pfRate) / 100) : 0;
    const taxDeduction = salary.taxDeduction || 0;
    const totalDeductions = pfDeduction + taxDeduction;

    // Net salary
    const netSalary = grossSalary - totalDeductions;

    return {
        employee: {
            id: employeeId,
            name: `${salary.employee.firstName} ${salary.employee.lastName}`,
            employeeId: salary.employee.user.employeeId,
            department: salary.employee.department,
            designation: salary.employee.designation
        },
        period: {
            month,
            year,
            monthName: new Date(year, month - 1).toLocaleString('default', { month: 'long' })
        },
        attendance: {
            workingDays,
            presentDays,
            leaveDays,
            halfDays,
            absentDays,
            payableDays
        },
        earnings: {
            monthlyWage: salary.monthlyWage,
            perDaySalary: Math.round(perDaySalary),
            grossSalary,
            components: salary.components
        },
        deductions: {
            pf: pfDeduction,
            tax: taxDeduction,
            total: totalDeductions
        },
        netSalary
    };
}

export async function getAllSalaries(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [salaries, total] = await Promise.all([
        prisma.salary.findMany({
            skip,
            take: limit,
            include: {
                employee: {
                    select: {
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
            orderBy: { updatedAt: 'desc' }
        }),
        prisma.salary.count()
    ]);

    return {
        salaries,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
}
