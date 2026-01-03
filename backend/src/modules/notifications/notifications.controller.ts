import { Request, Response, NextFunction } from 'express';
import * as notificationService from './notifications.service';
import { successResponse } from '../../utils/response';

export const getMyNotifications = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user!.id;
        const unreadOnly = req.query.unread === 'true';
        const notifications = await notificationService.getMyNotifications(userId, unreadOnly);
        successResponse(res, notifications, 'Notifications retrieved successfully');
    } catch (error) {
        next(error);
    }
};

export const markAsRead = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user!.id;
        const { id } = req.params;
        await notificationService.markAsRead(id, userId);
        successResponse(res, null, 'Notification marked as read');
    } catch (error) {
        next(error);
    }
};

export const markAllAsRead = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user!.id;
        await notificationService.markAllAsRead(userId);
        successResponse(res, null, 'All notifications marked as read');
    } catch (error) {
        next(error);
    }
};
