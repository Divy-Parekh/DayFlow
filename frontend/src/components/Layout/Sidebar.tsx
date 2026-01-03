import { NavLink } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../hooks/useRedux';
import { logout } from '../../app/slices/authSlice';
import {
    FiPieChart,
    FiClock,
    FiCalendar,
    FiUsers,
    FiDollarSign,
    FiUser,
    FiLogOut,
    FiZap
} from 'react-icons/fi';
import './Layout.css';

export function Sidebar() {
    const { user } = useAppSelector((state) => state.auth);
    const dispatch = useAppDispatch();

    const handleLogout = () => {
        dispatch(logout());
    };

    const isAdmin = user?.role === 'ADMIN';
    const isHR = user?.role === 'HR';
    const canManageEmployees = isAdmin || isHR;

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="logo">
                    <span className="logo-icon"><FiZap /></span>
                    <span className="logo-text">DayFlow</span>
                </div>
                <p className="logo-tagline">HRMS</p>
            </div>

            <nav className="sidebar-nav">
                <NavLink to="/dashboard" className="nav-item">
                    <span className="nav-icon"><FiPieChart /></span>
                    <span>Dashboard</span>
                </NavLink>

                <NavLink to="/attendance" className="nav-item">
                    <span className="nav-icon"><FiClock /></span>
                    <span>Attendance</span>
                </NavLink>

                <NavLink to="/leaves" className="nav-item">
                    <span className="nav-icon"><FiCalendar /></span>
                    <span>Leaves</span>
                </NavLink>

                {canManageEmployees && (
                    <NavLink to="/employees" className="nav-item">
                        <span className="nav-icon"><FiUsers /></span>
                        <span>Employees</span>
                    </NavLink>
                )}

                <NavLink to="/salary" className="nav-item">
                    <span className="nav-icon"><FiDollarSign /></span>
                    <span>Salary</span>
                </NavLink>

                <NavLink to="/profile" className="nav-item">
                    <span className="nav-icon"><FiUser /></span>
                    <span>Profile</span>
                </NavLink>
            </nav>

            <div className="sidebar-footer">
                <div className="user-info">
                    <div className="avatar">
                        {user?.employee?.firstName?.[0]}{user?.employee?.lastName?.[0]}
                    </div>
                    <div className="user-details">
                        <p className="user-name">
                            {user?.employee?.firstName} {user?.employee?.lastName}
                        </p>
                        <p className="user-role">{user?.role}</p>
                    </div>
                </div>
                <button className="btn btn-ghost logout-btn" onClick={handleLogout}>
                    <span className="nav-icon"><FiLogOut /></span>
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;
