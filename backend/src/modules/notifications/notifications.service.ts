import prisma from '../../config/database';
import { NotificationType } from '@prisma/client';

export async function createNotification(
    userId: string,
    title: string,
    message: string,
    type: NotificationType = NotificationType.INFO
) {
    return await prisma.notification.create({
        data: {
            userId,
            title,
            message,
            type
        }
    });
}

export async function getMyNotifications(userId: string, unreadOnly: boolean = false) {
    const where: any = { userId };
    if (unreadOnly) {
        where.isRead = false;
    }

    return await prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: 50 // Limit to last 50 notifications
    });
}

export async function markAsRead(id: string, userId: string) {
    // Verify ownership
    const notification = await prisma.notification.findUnique({
        where: { id }
    });

    if (!notification || notification.userId !== userId) {
        throw new Error('Notification not found or access denied');
    }

    return await prisma.notification.update({
        where: { id },
        data: { isRead: true }
    });
}

export async function markAllAsRead(userId: string) {
    return await prisma.notification.updateMany({
        where: { userId, isRead: false },
        data: { isRead: true }
    });
}
