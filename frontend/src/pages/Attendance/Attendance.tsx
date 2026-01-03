import { useState } from 'react';
import {
    useGetTodayAttendanceQuery,
    useCheckInMutation,
    useCheckOutMutation,
    useStartBreakMutation,
    useGetMyAttendanceQuery,
    useGetAttendanceSummaryQuery
} from '../../app/api/attendanceApi';
import { useAppSelector } from '../../hooks/useRedux';
import {
    LogIn,
    LogOut,
    Coffee,
    Briefcase,
    Clock,
    Calendar as CalendarIcon,
    PieChart
} from 'lucide-react';
import './Attendance.css';

export function Attendance() {
    const { user } = useAppSelector((state) => state.auth);

    const { data: todayData, refetch: refetchToday } = useGetTodayAttendanceQuery(undefined);
    const { data: historyData } = useGetMyAttendanceQuery({ page: 1, limit: 10 });
    const { data: summaryData } = useGetAttendanceSummaryQuery({});

    const [checkIn, { isLoading: isCheckingIn }] = useCheckInMutation();
    const [checkOut, { isLoading: isCheckingOut }] = useCheckOutMutation();
    const [startBreak, { isLoading: isStartingBreak }] = useStartBreakMutation();

    const [notes, setNotes] = useState('');

    const today = todayData?.data;
    const sessions = today?.sessions || [];
    const openSession = sessions.find((s: any) => !s.checkOut);
    const isCheckedIn = !!today?.checkIn && !today?.checkOut;
    // Note: API sets checkOut to null on main record if active. 
    // But if we want to know if *currently* working or on break:
    const isworking = openSession?.type === 'WORK';
    const isOnBreak = openSession?.type === 'BREAK';

    const handleCheckIn = async () => {
        try {
            await checkIn({ notes }).unwrap();
            setNotes('');
            refetchToday();
        } catch (error) {
            console.error('Check-in failed:', error);
        }
    };

    const handleCheckOut = async () => {
        try {
            await checkOut().unwrap();
            refetchToday();
        } catch (error) {
            console.error('Check-out failed:', error);
        }
    };

    const handleStartBreak = async () => {
        try {
            await startBreak().unwrap();
            refetchToday();
        } catch (error) {
            console.error('Start break failed:', error);
        }
    };

    const handleEndBreak = async () => {
        // End break is effectively checking in again to work
        try {
            await checkIn({ notes: 'Resuming from break' }).unwrap();
            refetchToday();
        } catch (error) {
            console.error('End break failed:', error);
        }
    };

    const formatTime = (dateStr?: string) => {
        if (!dateStr) return '--:--';
        return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const calculateDuration = (start: string, end?: string) => {
        const startTime = new Date(start).getTime();
        const endTime = end ? new Date(end).getTime() : new Date().getTime();
        const diffMins = Math.floor((endTime - startTime) / 60000);
        const hrs = Math.floor(diffMins / 60);
        const mins = diffMins % 60;
        return `${hrs}h ${mins}m`;
    };

    return (
        <div className="attendance-page">
            <div className="page-header">
                <h1 className="page-title">Attendance</h1>
                <p className="page-subtitle">Track your work hours and breaks</p>
            </div>

            <div className="attendance-grid">
                {/* Today's Status Card */}
                <div className="card status-card">
                    <div className="card-header">
                        <h3 className="card-title">Today's Status</h3>
                        <span className="current-date">
                            {new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}
                        </span>
                    </div>

                    <div className="status-content">
                        <div className="timer-display">
                            <Clock size={48} className="timer-icon" />
                            <div className="timer-info">
                                <span className="status-label">
                                    {isOnBreak ? 'On Break' : isworking ? 'Working' : today?.checkOut ? 'Day Completed' : 'Not Checked In'}
                                </span>
                                <span className="check-in-time">
                                    Since: {openSession ? formatTime(openSession.checkIn) : '--:--'}
                                </span>
                            </div>
                        </div>

                        <div className="action-buttons">
                            {!isCheckedIn && (
                                <button
                                    className="btn btn-primary btn-lg"
                                    onClick={handleCheckIn}
                                    disabled={isCheckingIn}
                                >
                                    <LogIn size={20} /> Check In
                                </button>
                            )}

                            {isworking && (
                                <>
                                    <button
                                        className="btn btn-warning btn-lg"
                                        onClick={handleStartBreak}
                                        disabled={isStartingBreak}
                                    >
                                        <Coffee size={20} /> Take Break
                                    </button>
                                    <button
                                        className="btn btn-danger btn-lg"
                                        onClick={handleCheckOut}
                                        disabled={isCheckingOut}
                                    >
                                        <LogOut size={20} /> Check Out
                                    </button>
                                </>
                            )}

                            {isOnBreak && (
                                <button
                                    className="btn btn-primary btn-lg"
                                    onClick={handleEndBreak}
                                    disabled={isCheckingIn}
                                >
                                    <Briefcase size={20} /> Resume Work
                                </button>
                            )}
                            {/* Allow Check Out from Break directly? User might forget to resume then checkout. */}
                            {isOnBreak && (
                                <button
                                    className="btn btn-danger btn-lg ml-2"
                                    onClick={handleCheckOut}
                                    disabled={isCheckingOut}
                                >
                                    <LogOut size={20} /> End Day
                                </button>
                            )}

                        </div>

                        {/* Session Timeline */}
                        {sessions.length > 0 && (
                            <div className="session-timeline">
                                <h4>Today's Timeline</h4>
                                <div className="timeline-list">
                                    {sessions.map((session: any) => (
                                        <div key={session.id} className={`timeline-item ${session.type.toLowerCase()}`}>
                                            <div className="timeline-icon">
                                                {session.type === 'WORK' ? <Briefcase size={14} /> : <Coffee size={14} />}
                                            </div>
                                            <div className="timeline-details">
                                                <span className="session-type">{session.type}</span>
                                                <span className="session-time">
                                                    {formatTime(session.checkIn)} - {session.checkOut ? formatTime(session.checkOut) : 'Now'}
                                                </span>
                                                <span className="session-duration">
                                                    {calculateDuration(session.checkIn, session.checkOut)}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Summary Widgets */}
                <div className="summary-widgets">
                    <div className="widget">
                        <div className="widget-icon primary">
                            <CalendarIcon size={24} />
                        </div>
                        <div className="widget-info">
                            <span className="widget-label">Total Days</span>
                            <span className="widget-value">{summaryData?.data?.totalDays || 0}</span>
                        </div>
                    </div>
                    <div className="widget">
                        <div className="widget-icon success">
                            <CheckCircleIcon size={24} />
                        </div>
                        <div className="widget-info">
                            <span className="widget-label">Present</span>
                            <span className="widget-value">{summaryData?.data?.present || 0}</span>
                        </div>
                    </div>
                    <div className="widget">
                        <div className="widget-icon warning">
                            <PieChart size={24} />
                        </div>
                        <div className="widget-info">
                            <span className="widget-label">Avg Hours</span>
                            <span className="widget-value">{summaryData?.data?.avgWorkHours || 0}h</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* History Table */}
            <div className="card history-card">
                <div className="card-header">
                    <h3 className="card-title">Attendance History</h3>
                </div>
                <div className="table-responsive">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Check In</th>
                                <th>Check Out</th>
                                <th>Work Hours</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {historyData?.data?.attendance?.map((record: any) => (
                                <tr key={record.id}>
                                    <td>{new Date(record.date).toLocaleDateString()}</td>
                                    <td>{formatTime(record.checkIn)}</td>
                                    <td>{formatTime(record.checkOut)}</td>
                                    <td>{record.workHours ? `${record.workHours.toFixed(1)}h` : '-'}</td>
                                    <td>
                                        <span className={`badge badge-${getStatusColor(record.status)}`}>
                                            {record.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function getStatusColor(status: string) {
    switch (status) {
        case 'PRESENT': return 'success';
        case 'ABSENT': return 'danger';
        case 'LEAVE': return 'warning';
        case 'HALF_DAY': return 'info';
        default: return 'neutral';
    }
}

function CheckCircleIcon({ size = 20, className = '' }: { size?: number, className?: string }) {
    return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`lucide lucide-check-circle ${className}`}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
}

export default Attendance;
