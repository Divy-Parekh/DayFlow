import { Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { AuthRequest } from './auth.middleware';
import { forbiddenResponse } from '../utils/response';

/**
 * Role-Based Access Control Middleware
 * Creates a middleware that checks if the user has one of the allowed roles
 */
export function rbacMiddleware(...allowedRoles: Role[]) {
    return (req: AuthRequest, res: Response, next: NextFunction): void => {
        if (!req.user) {
            forbiddenResponse(res, 'Authentication required');
            return;
        }

        if (!allowedRoles.includes(req.user.role)) {
            forbiddenResponse(res, `Access denied. Required roles: ${allowedRoles.join(', ')}`);
            return;
        }

        next();
    };
}

/**
 * Middleware for Admin only routes
 */
export const adminOnly = rbacMiddleware(Role.ADMIN);

/**
 * Middleware for Admin and HR routes
 */
export const adminOrHR = rbacMiddleware(Role.ADMIN, Role.HR);

/**
 * Middleware for all authenticated users
 */
export const allRoles = rbacMiddleware(Role.ADMIN, Role.HR, Role.EMPLOYEE);

export default rbacMiddleware;
