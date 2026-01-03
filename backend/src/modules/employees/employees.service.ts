import bcrypt from 'bcryptjs';
import prisma from '../../config/database';
import { Role } from '@prisma/client';
import { generateEmployeeId, generateRandomPassword } from '../../utils/helpers';

export interface CreateEmployeeInput {
    email: string;
    password?: string;
    role: Role;
    firstName: string;
    lastName: string;
    company: string;
    department: string;
    designation: string;
    managerId?: string;
    phone?: string;
    address?: string;
    bio?: string;
    skills?: any;
    certificates?: any;
    dateOfJoining: Date;
    salary?: {
        monthlyWage: number;
        yearlyWage: number;
        components?: any;
        taxDeduction: number;
    };
}

export interface UpdateEmployeeInput {
    firstName?: string;
    lastName?: string;
    department?: string;
    designation?: string;
    phone?: string;
    address?: string;
    bio?: string;
    skills?: string[];
    isActive?: boolean;
    salary?: {
        monthlyWage: number;
        yearlyWage: number;
        components: any;
        taxDeduction: number;
    };
}
export async function createEmployee(input: CreateEmployeeInput) {
    const {
        email,
        password,
        role,
        firstName,
        lastName,
        company,
        department,
        designation,
        managerId,
        phone,
        address,
        bio,
        skills,
        certificates,
        dateOfJoining,
        salary
    } = input;

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
        where: { email }
    });

    if (existingUser) {
        throw new Error('Email already registered');
    }

    // Generate employee ID
    const year = new Date().getFullYear();
    const count = await prisma.user.count();
    const employeeId = generateEmployeeId(company, firstName, lastName, year, count + 1);

    // Check if generated ID exists (rare collision)
    const existingEmployeeId = await prisma.user.findUnique({
        where: { employeeId }
    });

    if (existingEmployeeId) {
        throw new Error('Employee ID generation conflict. Please try again.');
    }

    // Password Logic
    const plainPassword = password || generateRandomPassword(10);
    const passwordHash = await bcrypt.hash(plainPassword, 12);

    const user = await prisma.user.create({
        data: {
            employeeId,
            email,
            passwordHash,
            tempPassword: plainPassword,
            role,
            employee: {
                create: {
                    firstName,
                    lastName,
                    company,
                    department,
                    designation,
                    managerId,
                    phone,
                    address,
                    bio,
                    skills,
                    certificates,
                    dateOfJoining: new Date(dateOfJoining),
                    // Create salary if provided
                    ...(salary && {
                        salary: {
                            create: {
                                monthlyWage: salary.monthlyWage,
                                yearlyWage: salary.yearlyWage,
                                components: salary.components,
                                taxDeduction: salary.taxDeduction
                            }
                        }
                    })
                }
            }
        },
        include: {
            employee: {
                include: { salary: true }
            }
        }
    });

    return {
        id: user.id,
        employeeId: user.employeeId,
        email: user.email,
        role: user.role,
        employee: user.employee,
        generatedPassword: plainPassword // Return for display
    };
}

export async function getAllEmployees(
    page: number = 1,
    limit: number = 10,
    search?: string,
    department?: string
) {
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
        where.OR = [
            { email: { contains: search, mode: 'insensitive' } },
            { employeeId: { contains: search, mode: 'insensitive' } },
            { employee: { firstName: { contains: search, mode: 'insensitive' } } },
            { employee: { lastName: { contains: search, mode: 'insensitive' } } }
        ];
    }

    if (department) {
        where.employee = {
            ...where.employee,
            department: { equals: department, mode: 'insensitive' }
        };
    }

    const [employees, total] = await Promise.all([
        prisma.user.findMany({
            where,
            skip,
            take: limit,
            include: {
                employee: {
                    include: {
                        manager: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true
                            }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        }),
        prisma.user.count({ where })
    ]);

    return {
        employees: employees.map(user => ({
            id: user.id,
            employeeId: user.employeeId,
            email: user.email,
            role: user.role,
            isActive: user.isActive,
            tempPassword: user.tempPassword,
            employee: user.employee
        })),
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
}

export async function getEmployeeById(id: string) {
    const user = await prisma.user.findUnique({
        where: { id },
        include: {
            employee: {
                include: {
                    manager: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            designation: true
                        }
                    },
                    subordinates: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            designation: true
                        }
                    },
                    salary: true
                }
            }
        }
    });

    if (!user) {
        throw new Error('Employee not found');
    }

    return {
        id: user.id,
        employeeId: user.employeeId,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        employee: user.employee
    };
}

export async function updateEmployee(id: string, input: UpdateEmployeeInput) {
    const user = await prisma.user.findUnique({
        where: { id },
        include: { employee: true }
    });

    if (!user || !user.employee) {
        throw new Error('Employee not found');
    }

    const { isActive, salary, ...employeeData } = input;

    const [updatedUser] = await prisma.$transaction([
        prisma.user.update({
            where: { id },
            data: {
                isActive: isActive !== undefined ? isActive : user.isActive
            },
            include: { employee: true }
        }),
        prisma.employee.update({
            where: { id: user.employee.id },
            data: {
                ...employeeData,
                ...(salary && {
                    salary: {
                        upsert: {
                            create: {
                                monthlyWage: salary.monthlyWage,
                                yearlyWage: salary.yearlyWage,
                                components: salary.components,
                                taxDeduction: salary.taxDeduction,
                                pfRate: 0 // Default or standard
                            },
                            update: {
                                monthlyWage: salary.monthlyWage,
                                yearlyWage: salary.yearlyWage,
                                components: salary.components,
                                taxDeduction: salary.taxDeduction
                            }
                        }
                    }
                })
            }
        })
    ]);

    return {
        id: updatedUser.id,
        employeeId: updatedUser.employeeId,
        email: updatedUser.email,
        role: updatedUser.role,
        isActive: updatedUser.isActive,
        employee: updatedUser.employee
    };
}

export async function deleteEmployee(id: string) {
    const user = await prisma.user.findUnique({
        where: { id }
    });

    if (!user) {
        throw new Error('Employee not found');
    }

    await prisma.user.delete({
        where: { id }
    });

    return { message: 'Employee deleted successfully' };
}

export async function getDepartments() {
    const departments = await prisma.employee.findMany({
        select: { department: true },
        distinct: ['department']
    });

    return departments.map(d => d.department);
}
