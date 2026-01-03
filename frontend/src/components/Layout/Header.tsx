import { useAppSelector } from '../../hooks/useRedux';
import { useGetTodayAttendanceQuery } from '../../app/api/attendanceApi';
import { Notifications } from '../Notifications/Notifications';
import './Layout.css';
import { FiClock, FiCheckCircle, FiLogOut, FiSend } from 'react-icons/fi';

export function Header() {
    const { user } = useAppSelector((state) => state.auth);
    const { data: attendanceData } = useGetTodayAttendanceQuery();

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 17) return 'Good afternoon';
        return 'Good evening';
    };

    const getStatusInfo = () => {
        const attendance = attendanceData?.data;

        if (attendance?.status === 'LEAVE') {
            return { label: 'On Time Off', color: 'badge-warning', icon: <FiSend /> };
        }

        if (attendance?.checkOut) {
            return { label: 'Checked Out', color: 'badge-yellow', icon: <FiLogOut /> };
        }

        if (attendance?.checkIn) {
            return { label: 'Checked In', color: 'badge-success', icon: <FiCheckCircle /> };
        }

        return { label: 'Not Checked In', color: 'badge-ghost', icon: <FiClock /> };
    };

    const status = getStatusInfo();

    return (
        <header className="header">
            <div className="header-left">
                <h2 className="greeting">
                    {getGreeting()}, {user?.employee?.firstName || 'User'}! 👋
                </h2>
                <p className="greeting-subtitle">
                    {new Date().toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                    })}
                </p>
            </div>

            <div className="header-right">
                <div className={`status-badge ${status.color}`}>
                    {status.icon}
                    <span>{status.label}</span>
                </div>

                <Notifications />

                <div className="header-badge">
                    <span className="header-badge-label">ID: {user?.employeeId}</span>
                </div>
            </div>
        </header>
    );
}

export default Header;
