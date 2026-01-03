import { Router } from 'express';
import * as authController from './auth.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

// Public routes
router.post('/login', authController.login);

// Protected routes
router.post('/logout', authMiddleware, authController.logout);
router.post('/reset-password', authMiddleware, authController.resetPassword);
router.get('/me', authMiddleware, authController.getProfile);

export default router;
