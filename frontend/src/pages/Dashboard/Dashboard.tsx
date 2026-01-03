import { useAppSelector } from '../../hooks/useRedux';
import { useGetTodayAttendanceQuery, useGetAttendanceSummaryQuery } from '../../app/api/attendanceApi';
import { useGetLeaveBalanceQuery, useGetMyLeavesQuery } from '../../app/api/leavesApi';
import './Dashboard.css';

export function Dashboard() {
    const { user } = useAppSelector((state) => state.auth);

    const { data: todayAttendance } = useGetTodayAttendanceQuery();
    const { data: attendanceSummary } = useGetAttendanceSummaryQuery({});
    const { data: leaveBalance } = useGetLeaveBalanceQuery({});
    const { data: pendingLeaves } = useGetMyLeavesQuery({ status: 'PENDING' });

    const isAdmin = user?.role === 'ADMIN';
    const isHR = user?.role === 'HR';

    const todayStatus = todayAttendance?.data;
    const summary = attendanceSummary?.data;
    const balance = leaveBalance?.data;

    return (
        <div className="dashboard">
            <div className="page-header">
                <h1 className="page-title">Dashboard</h1>
                <p className="page-subtitle">Overview of your work activity</p>
            </div>

            {/* Quick Actions */}
            <div className="quick-actions">
                <div className="action-card attendance-action">
                    <div className="action-icon">🕐</div>
                    <div className="action-content">
                        <h3>Today's Status</h3>
                        {todayStatus?.checkIn ? (
                            <div className="action-status">
                                <span className="badge badge-success">Checked In</span>
                                <p className="action-time">
                                    {new Date(todayStatus.checkIn).toLocaleTimeString()}
                                </p>
                                {todayStatus.checkOut && (
                                    <p className="action-time">
                                        Out: {new Date(todayStatus.checkOut).toLocaleTimeString()}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <span className="badge badge-warning">Not Checked In</span>
                        )}
                    </div>
                </div>

                <div className="action-card">
                    <div className="action-icon">📅</div>
                    <div className="action-content">
                        <h3>This Month</h3>
                        <p className="action-value">{summary?.present || 0} days</p>
                        <p className="action-label">Present</p>
                    </div>
                </div>

                <div className="action-card">
                    <div className="action-icon">⏱️</div>
                    <div className="action-content">
                        <h3>Avg. Work Hours</h3>
                        <p className="action-value">{summary?.avgWorkHours?.toFixed(1) || '0'} hrs</p>
                        <p className="action-label">Per day</p>
                    </div>
                </div>

                <div className="action-card">
                    <div className="action-icon">🌴</div>
                    <div className="action-content">
                        <h3>Leave Balance</h3>
                        <p className="action-value">{balance?.balance?.paid || 0} days</p>
                        <p className="action-label">Paid leaves</p>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                <div className="stat-card success">
                    <div className="stat-value">{summary?.present || 0}</div>
                    <div className="stat-label">Days Present</div>
                </div>
                <div className="stat-card warning">
                    <div className="stat-value">{summary?.leave || 0}</div>
                    <div className="stat-label">Days on Leave</div>
                </div>
                <div className="stat-card info">
                    <div className="stat-value">{summary?.halfDay || 0}</div>
                    <div className="stat-label">Half Days</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{summary?.totalWorkHours?.toFixed(0) || 0}</div>
                    <div className="stat-label">Total Work Hours</div>
                </div>
            </div>

            {/* Dashboard Cards */}
            <div className="dashboard-grid">
                {/* Leave Balance Card */}
                <div className="card dashboard-card">
                    <div className="card-header">
                        <h3 className="card-title">Leave Balance</h3>
                        <span className="badge badge-neutral">{balance?.year || new Date().getFullYear()}</span>
                    </div>
                    <div className="leave-balance-grid">
                        <div className="leave-balance-item">
                            <div className="leave-type">
                                <span className="leave-icon">💼</span>
                                <span>Paid Leave</span>
                            </div>
                            <div className="leave-stats">
                                <span className="leave-remaining">{balance?.balance?.paid || 0}</span>
                                <span className="leave-total">/ {balance?.total?.paid || 0}</span>
                            </div>
                        </div>
                        <div className="leave-balance-item">
                            <div className="leave-type">
                                <span className="leave-icon">🏥</span>
                                <span>Sick Leave</span>
                            </div>
                            <div className="leave-stats">
                                <span className="leave-remaining">{balance?.balance?.sick || 0}</span>
                                <span className="leave-total">/ {balance?.total?.sick || 0}</span>
                            </div>
                        </div>
                        <div className="leave-balance-item">
                            <div className="leave-type">
                                <span className="leave-icon">☕</span>
                                <span>Casual Leave</span>
                            </div>
                            <div className="leave-stats">
                                <span className="leave-remaining">{balance?.balance?.casual || 0}</span>
                                <span className="leave-total">/ {balance?.total?.casual || 0}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Pending Leaves Card */}
                <div className="card dashboard-card">
                    <div className="card-header">
                        <h3 className="card-title">Pending Requests</h3>
                        <span className="badge badge-warning">
                            {pendingLeaves?.data?.leaves?.length || 0}
                        </span>
                    </div>
                    {pendingLeaves?.data?.leaves?.length ? (
                        <div className="pending-list">
                            {pendingLeaves.data.leaves.slice(0, 3).map((leave) => (
                                <div key={leave.id} className="pending-item">
                                    <div className="pending-info">
                                        <span className="pending-type">{leave.type} Leave</span>
                                        <span className="pending-dates">
                                            {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <span className="badge badge-warning">Pending</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <p>No pending requests</p>
                        </div>
                    )}
                </div>

                {/* Admin/HR Quick Stats */}
                {(isAdmin || isHR) && (
                    <div className="card dashboard-card admin-card">
                        <div className="card-header">
                            <h3 className="card-title">Quick Links</h3>
                            <span className="badge badge-info">{user?.role}</span>
                        </div>
                        <div className="admin-links">
                            <a href="/employees" className="admin-link">
                                <span>👥</span>
                                <span>Manage Employees</span>
                            </a>
                            <a href="/leaves" className="admin-link">
                                <span>📋</span>
                                <span>Review Leave Requests</span>
                            </a>
                            <a href="/attendance" className="admin-link">
                                <span>📊</span>
                                <span>View Attendance Reports</span>
                            </a>
                            {isAdmin && (
                                <a href="/salary" className="admin-link">
                                    <span>💰</span>
                                    <span>Manage Salaries</span>
                                </a>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;
