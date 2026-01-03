import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import ProtectedRoute from '../components/ProtectedRoute';

// Pages
import Login from '../pages/Auth/Login';
import Dashboard from '../pages/Dashboard/Dashboard';
import Attendance from '../pages/Attendance/Attendance';
import Leave from '../pages/Leave/Leave';
import Employees from '../pages/Employees/Employees';
import AddEmployee from '../pages/Employees/AddEmployee'; // Import the new component
import Salary from '../pages/Salary/Salary';
import Profile from '../pages/Profile/Profile';

export function AppRoutes() {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />

            {/* Protected Routes */}
            <Route
                element={
                    <ProtectedRoute>
                        <Layout />
                    </ProtectedRoute>
                }
            >
                <Route path="/dashboard" element={<Dashboard />} />

                <Route path="/attendance" element={<Attendance />} />

                <Route path="/leaves" element={<Leave />} />

                <Route
                    path="/employees"
                    element={
                        <ProtectedRoute allowedRoles={['ADMIN', 'HR']}>
                            <Employees />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/employees/new"
                    element={
                        <ProtectedRoute allowedRoles={['ADMIN']}>
                            <AddEmployee />
                        </ProtectedRoute>
                    }
                />

                <Route path="/employees/:id" element={<Profile />} />

                <Route path="/salary" element={<Salary />} />

                <Route path="/profile" element={<Profile />} />
            </Route>

            {/* Redirect root to dashboard */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* Catch all - redirect to dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
    );
}

export default AppRoutes;
