import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../config/database';
import config from '../../config';
import { JwtPayload } from '../../middlewares/auth.middleware';

export interface LoginInput {
    email: string;
    password: string;
}

export interface LoginResult {
    user: {
        id: string;
        email: string;
        employeeId: string;
        role: string;
        employee: {
            id: string;
            firstName: string;
            lastName: string;
            company: string;
            department: string;
            designation: string;
            profileImage: string | null;
        } | null;
    };
    token: string;
}

export async function login(input: LoginInput): Promise<LoginResult> {
    const { email, password } = input;

    const user = await prisma.user.findUnique({
        where: { email },
        include: {
            employee: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    company: true,
                    department: true,
                    designation: true,
                    profileImage: true
                }
            }
        }
    });

    if (!user) {
        throw new Error('Invalid email or password');
    }

    if (!user.isActive) {
        throw new Error('Account is deactivated. Please contact HR.');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
        throw new Error('Invalid email or password');
    }

    const payload: JwtPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
        employeeId: user.employeeId
    };

    const token = jwt.sign(payload, config.jwtSecret, {
        expiresIn: config.jwtExpiresIn
    });

    return {
        user: {
            id: user.id,
            email: user.email,
            employeeId: user.employeeId,
            role: user.role,
            employee: user.employee
        },
        token
    };
}

export async function resetPassword(
    userId: string,
    currentPassword: string,
    newPassword: string
): Promise<void> {
    const user = await prisma.user.findUnique({
        where: { id: userId }
    });

    if (!user) {
        throw new Error('User not found');
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);

    if (!isPasswordValid) {
        throw new Error('Current password is incorrect');
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
        where: { id: userId },
        data: { passwordHash: newPasswordHash }
    });
}

export async function getProfile(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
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
                    salary: true
                }
            }
        }
    });

    if (!user) {
        throw new Error('User not found');
    }

    return {
        id: user.id,
        email: user.email,
        employeeId: user.employeeId,
        role: user.role,
        employee: user.employee
    };
}
