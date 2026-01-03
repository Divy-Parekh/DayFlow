import { Request, Response } from 'express';
import { z } from 'zod';
import * as authService from './auth.service';
import { successResponse, errorResponse, unauthorizedResponse } from '../../utils/response';
import { AuthRequest } from '../../middlewares/auth.middleware';

const loginSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(6, 'Password must be at least 6 characters')
});

const resetPasswordSchema = z.object({
    currentPassword: z.string().min(6),
    newPassword: z.string().min(6, 'New password must be at least 6 characters')
});

export async function login(req: Request, res: Response): Promise<void> {
    try {
        const validation = loginSchema.safeParse(req.body);

        if (!validation.success) {
            errorResponse(res, 'Validation failed', 400, validation.error.errors[0].message);
            return;
        }

        const result = await authService.login(validation.data);
        successResponse(res, 'Login successful', result);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Login failed';
        unauthorizedResponse(res, message);
    }
}

export async function logout(req: AuthRequest, res: Response): Promise<void> {
    // JWT is stateless, so logout is handled on the client side
    // This endpoint can be used to blacklist tokens if needed
    successResponse(res, 'Logout successful');
}

export async function resetPassword(req: AuthRequest, res: Response): Promise<void> {
    try {
        if (!req.user) {
            unauthorizedResponse(res, 'Not authenticated');
            return;
        }

        const validation = resetPasswordSchema.safeParse(req.body);

        if (!validation.success) {
            errorResponse(res, 'Validation failed', 400, validation.error.errors[0].message);
            return;
        }

        await authService.resetPassword(
            req.user.userId,
            validation.data.currentPassword,
            validation.data.newPassword
        );

        successResponse(res, 'Password reset successful');
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Password reset failed';
        errorResponse(res, message);
    }
}

export async function getProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
        if (!req.user) {
            unauthorizedResponse(res, 'Not authenticated');
            return;
        }

        const profile = await authService.getProfile(req.user.userId);
        successResponse(res, 'Profile retrieved successfully', profile);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to get profile';
        errorResponse(res, message);
    }
}
