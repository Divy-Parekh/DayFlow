import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config';
import { unauthorizedResponse } from '../utils/response';
import prisma from '../config/database';
import { Role } from '@prisma/client';

export interface JwtPayload {
    userId: string;
    email: string;
    role: Role;
    employeeId: string;
}

export interface AuthRequest extends Request {
    user?: JwtPayload & { dbEmployeeId?: string };
}

export async function authMiddleware(
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            unauthorizedResponse(res, 'No token provided');
            return;
        }

        const token = authHeader.split(' ')[1];

        try {
            const decoded = jwt.verify(token, config.jwtSecret) as JwtPayload;

            // Verify user still exists and is active
            const user = await prisma.user.findUnique({
                where: { id: decoded.userId },
                include: { employee: true }
            });

            if (!user || !user.isActive) {
                unauthorizedResponse(res, 'User not found or inactive');
                return;
            }

            req.user = {
                ...decoded,
                dbEmployeeId: user.employee?.id
            };

            next();
        } catch (jwtError) {
            unauthorizedResponse(res, 'Invalid or expired token');
            return;
        }
    } catch (error) {
        unauthorizedResponse(res, 'Authentication failed');
        return;
    }
}

export default authMiddleware;
