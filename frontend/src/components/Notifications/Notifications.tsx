import { useState, useRef, useEffect } from 'react';
import { Bell, Check, Trash2, Info, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import {
    useGetNotificationsQuery,
    useMarkAsReadMutation,
    useMarkAllAsReadMutation
} from '../../app/api/notificationsApi';
import './Notifications.css';

export function Notifications() {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const { data: notificationsData, refetch } = useGetNotificationsQuery({});
    const [markAsRead] = useMarkAsReadMutation();
    const [markAllAsRead] = useMarkAllAsReadMutation();

    const notifications = Array.isArray(notificationsData?.data) ? notificationsData.data : [];
    const unreadCount = notifications.filter(n => !n.isRead).length;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleMarkAsRead = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await markAsRead(id).unwrap();
            refetch();
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await markAllAsRead().unwrap();
            refetch();
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'SUCCESS': return <CheckCircle className="notif-icon success" size={18} />;
            case 'WARNING': return <AlertTriangle className="notif-icon warning" size={18} />;
            case 'ERROR': return <XCircle className="notif-icon error" size={18} />;
            default: return <Info className="notif-icon info" size={18} />;
        }
    };

    const formatTime = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now.getTime() - date.getTime();

        // Less than an hour
        if (diff < 60 * 60 * 1000) {
            const mins = Math.floor(diff / (60 * 1000));
            return `${mins}m ago`;
        }
        // Less than a day
        if (diff < 24 * 60 * 60 * 1000) {
            const hours = Math.floor(diff / (60 * 60 * 1000));
            return `${hours}h ago`;
        }
        return date.toLocaleDateString();
    };

    return (
        <div className="notifications-container" ref={dropdownRef}>
            <button
                className="btn-icon notification-trigger"
                onClick={() => setIsOpen(!isOpen)}
            >
                <Bell size={20} />
                {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
            </button>

            {isOpen && (
                <div className="notifications-dropdown">
                    <div className="dropdown-header">
                        <h3>Notifications</h3>
                        {unreadCount > 0 && (
                            <button
                                className="btn-text btn-sm"
                                onClick={handleMarkAllAsRead}
                            >
                                Mark all read
                            </button>
                        )}
                    </div>

                    <div className="notifications-list">
                        {notifications.length > 0 ? (
                            notifications.map((notif) => (
                                <div
                                    key={notif.id}
                                    className={`notification-item ${!notif.isRead ? 'unread' : ''}`}
                                >
                                    <div className="notification-icon-wrapper">
                                        {getIcon(notif.type)}
                                    </div>
                                    <div className="notification-content">
                                        <p className="notification-title">{notif.title}</p>
                                        <p className="notification-message">{notif.message}</p>
                                        <span className="notification-time">{formatTime(notif.createdAt)}</span>
                                    </div>
                                    {!notif.isRead && (
                                        <button
                                            className="btn-icon-sm mark-read-btn"
                                            onClick={(e) => handleMarkAsRead(notif.id, e)}
                                            title="Mark as read"
                                        >
                                            <div className="unread-dot"></div>
                                        </button>
                                    )}
                                </div>
                            ))
                        ) : (
                            <div className="empty-notifications">
                                <Bell size={32} className="text-tertiary" />
                                <p>No notifications</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
