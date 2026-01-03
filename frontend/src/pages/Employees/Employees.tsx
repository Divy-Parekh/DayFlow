import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../hooks/useRedux';
import {
    useGetEmployeesQuery,
    useDeleteEmployeeMutation,
    useGetDepartmentsQuery,
} from '../../app/api/employeesApi';
import { FiTrash2, FiEye, FiPlus, FiSearch, FiFilter, FiBriefcase, FiMail, FiLock } from 'react-icons/fi';
import './Employees.css';

export function Employees() {
    const { user } = useAppSelector((state) => state.auth);
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [activeDepartment, setActiveDepartment] = useState('');

    const { data: employeesData, refetch } = useGetEmployeesQuery({
        page: 1,
        search: searchTerm,
        department: activeDepartment
    });

    const { data: departments } = useGetDepartmentsQuery();
    const [deleteEmployee] = useDeleteEmployeeMutation();

    const isAdmin = user?.role === 'ADMIN';

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this employee? This action cannot be undone.')) {
            try {
                await deleteEmployee(id).unwrap();
                refetch();
            } catch (error) {
                console.error('Failed to delete employee:', error);
            }
        }
    };

    return (
        <div className="employees-page">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Employees</h1>
                    <p className="page-subtitle">Manage company workforce</p>
                </div>
                {isAdmin && (
                    <button className="btn btn-primary" onClick={() => navigate('/employees/new')}>
                        <FiPlus /> Add Employee
                    </button>
                )}
            </div>

            {/* Filters */}
            <div className="filters-bar">
                <div className="search-box">
                    <div className="search-icon-wrapper">
                        <FiSearch className="search-icon" />
                    </div>
                    <input
                        type="text"
                        className="form-input pl-10"
                        placeholder="Search by name or ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="filter-group">
                    <div className="filter-icon-wrapper">
                        <FiFilter className="filter-icon" />
                    </div>
                    <select
                        className="form-select pl-10"
                        value={activeDepartment}
                        onChange={(e) => setActiveDepartment(e.target.value)}
                    >
                        <option value="">All Departments</option>
                        {departments?.data?.map((dept: string) => (
                            <option key={dept} value={dept}>{dept}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Employees Grid */}
            <div className="employees-grid">
                {employeesData?.data?.employees?.map((emp: any) => (
                    <div key={emp.employeeId} className="employee-card">
                        <div className="employee-header">
                            <div className="avatar avatar-lg">
                                {emp.employee?.firstName?.[0]}{emp.employee?.lastName?.[0]}
                            </div>
                            <div className="employee-status">
                                <span className={`status-dot ${emp.isActive ? 'active' : 'inactive'}`}></span>
                            </div>
                        </div>

                        <div className="employee-info">
                            <h3 className="employee-name">
                                {emp.employee?.firstName} {emp.employee?.lastName}
                            </h3>
                            <p className="employee-designation">{emp.employee?.designation}</p>
                            <p className="employee-id">{emp.employeeId}</p>
                        </div>

                        <div className="employee-meta">
                            <div className="meta-item">
                                <FiBriefcase className="meta-icon" />
                                <span>{emp.employee?.department}</span>
                            </div>
                            <div className="meta-item">
                                <FiMail className="meta-icon" />
                                <span>{emp.email}</span>
                            </div>
                            {/* Temp Password Display - Only if present and User is Admin */}
                            {isAdmin && emp.tempPassword && (
                                <div className="meta-item text-orange-600 bg-orange-50 px-2 rounded -ml-2" title="Temporary Password">
                                    <FiLock className="meta-icon" />
                                    <span className="font-mono font-bold tracking-wider">{emp.tempPassword}</span>
                                </div>
                            )}
                        </div>

                        <div className="employee-actions">
                            <button
                                className="btn btn-sm btn-outline flex items-center gap-2"
                                onClick={() => navigate(`/employees/${emp.id}`)}
                            >
                                <FiEye /> View Profile
                            </button>
                            {isAdmin && (
                                <button
                                    className="btn btn-sm btn-ghost text-red-500 hover:bg-red-50"
                                    onClick={() => handleDelete(emp.id)}
                                    title="Delete Employee"
                                >
                                    <FiTrash2 />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Employees;
