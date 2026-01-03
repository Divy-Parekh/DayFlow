import { useState } from 'react';
import { useAppSelector } from '../../hooks/useRedux';
import {
    useGetMySalaryQuery,
    useGetMyPayslipQuery,
    useGetAllSalariesQuery,
    useUpdateSalaryMutation,
} from '../../app/api/salaryApi';
import './Salary.css';

export function Salary() {
    const { user } = useAppSelector((state) => state.auth);
    const [activeTab, setActiveTab] = useState<'my' | 'all'>('my');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState({
        monthlyWage: 0,
        pfRate: 0,
        taxDeduction: 0,
    });

    const { data: mySalary } = useGetMySalaryQuery(undefined, {
        skip: user?.role === 'ADMIN' && activeTab === 'all'
    });

    const { data: payslip } = useGetMyPayslipQuery({}, {
        skip: user?.role === 'ADMIN' && activeTab === 'all'
    });

    const { data: allSalaries, refetch: refetchAll } = useGetAllSalariesQuery({ page: 1 }, {
        skip: activeTab === 'my'
    });

    const [updateSalary] = useUpdateSalaryMutation();

    const isAdmin = user?.role === 'ADMIN';

    const handleEdit = (salary: any) => {
        setEditingId(salary.employeeId);
        setEditForm({
            monthlyWage: salary.monthlyWage,
            pfRate: salary.pfRate || 12,
            taxDeduction: salary.taxDeduction || 0,
        });
    };

    const handleUpdate = async () => {
        if (!editingId) return;
        try {
            await updateSalary({
                empId: editingId,
                data: editForm
            }).unwrap();
            setEditingId(null);
            refetchAll();
        } catch (error) {
            console.error('Failed to update salary:', error);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <div className="salary-page">
            <div className="page-header">
                <h1 className="page-title">Salary & Payroll</h1>
                <p className="page-subtitle">Manage salaries and view payslips</p>
            </div>

            {isAdmin && (
                <div className="tabs">
                    <button
                        className={`tab ${activeTab === 'my' ? 'active' : ''}`}
                        onClick={() => setActiveTab('my')}
                    >
                        My Salary
                    </button>
                    <button
                        className={`tab ${activeTab === 'all' ? 'active' : ''}`}
                        onClick={() => setActiveTab('all')}
                    >
                        All Employees
                    </button>
                </div>
            )}

            {activeTab === 'my' ? (
                <div className="my-salary-container">
                    {/* Salary Structure Card */}
                    <div className="card salary-structure">
                        <div className="card-header">
                            <h3 className="card-title">Salary Structure</h3>
                            <span className="badge badge-success">Active</span>
                        </div>

                        <div className="salary-stats">
                            <div className="stat-block">
                                <span className="stat-label">Monthly Gross</span>
                                <span className="stat-value">{formatCurrency(mySalary?.data?.monthlyWage || 0)}</span>
                            </div>
                            <div className="stat-block">
                                <span className="stat-label">Annual CTC</span>
                                <span className="stat-value">{formatCurrency(mySalary?.data?.yearlyWage || 0)}</span>
                            </div>
                        </div>

                        <div className="components-grid">
                            <div className="component-item">
                                <span>Basic Salary</span>
                                <span>{formatCurrency(mySalary?.data?.components?.basic || 0)}</span>
                            </div>
                            <div className="component-item">
                                <span>HRA</span>
                                <span>{formatCurrency(mySalary?.data?.components?.hra || 0)}</span>
                            </div>
                            <div className="component-item">
                                <span>Special Allowance</span>
                                <span>{formatCurrency(mySalary?.data?.components?.specialAllowance || 0)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Current Month Payslip Preview */}
                    {payslip?.data && (
                        <div className="card payslip-card">
                            <div className="card-header">
                                <h3 className="card-title">
                                    Payslip: {payslip.data.period.monthName} {payslip.data.period.year}
                                </h3>
                                <button className="btn btn-sm btn-primary">Download PDF</button>
                            </div>

                            <div className="payslip-summary-grid">
                                <div className="payslip-section earnings">
                                    <h4>Earnings</h4>
                                    <div className="payslip-row">
                                        <span>Basic Salary</span>
                                        <span>{formatCurrency(payslip.data.earnings.grossSalary)}</span>
                                    </div>
                                </div>

                                <div className="payslip-section deductions">
                                    <h4>Deductions</h4>
                                    <div className="payslip-row">
                                        <span>PF ({mySalary?.data?.pfRate}%)</span>
                                        <span>{formatCurrency(payslip.data.deductions.pf)}</span>
                                    </div>
                                    <div className="payslip-row">
                                        <span>Tax</span>
                                        <span>{formatCurrency(payslip.data.deductions.tax)}</span>
                                    </div>
                                    <div className="payslip-divider"></div>
                                    <div className="payslip-row total">
                                        <span>Total Deductions</span>
                                        <span>{formatCurrency(payslip.data.deductions.total)}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="payslip-footer">
                                <div className="net-salary">
                                    <span>Net Salary</span>
                                    <span className="amount">{formatCurrency(payslip.data.netSalary)}</span>
                                </div>
                                <div className="attendance-info">
                                    <span>Payable Days: {payslip.data.attendance.payableDays}</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Employee Salaries</h3>
                    </div>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Employee</th>
                                    <th>Monthly Wage</th>
                                    <th>Yearly Wage</th>
                                    <th>PF Rate</th>
                                    <th>Tax</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {allSalaries?.data?.salaries?.map((salary) => (
                                    <tr key={salary.employeeId}>
                                        <td>
                                            <div className="employee-cell">
                                                <div>
                                                    <div>{salary.employee.firstName} {salary.employee.lastName}</div>
                                                    <div className="text-secondary text-sm">{salary.employee.user.employeeId}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            {editingId === salary.employeeId ? (
                                                <input
                                                    type="number"
                                                    className="form-input btn-sm"
                                                    value={editForm.monthlyWage}
                                                    onChange={(e) => setEditForm({ ...editForm, monthlyWage: Number(e.target.value) })}
                                                />
                                            ) : (
                                                formatCurrency(salary.monthlyWage)
                                            )}
                                        </td>
                                        <td>{formatCurrency(salary.yearlyWage)}</td>
                                        <td>
                                            {editingId === salary.employeeId ? (
                                                <input
                                                    type="number"
                                                    className="form-input btn-sm"
                                                    value={editForm.pfRate}
                                                    onChange={(e) => setEditForm({ ...editForm, pfRate: Number(e.target.value) })}
                                                />
                                            ) : (
                                                `${salary.pfRate || 0}%`
                                            )}
                                        </td>
                                        <td>
                                            {editingId === salary.employeeId ? (
                                                <input
                                                    type="number"
                                                    className="form-input btn-sm"
                                                    value={editForm.taxDeduction}
                                                    onChange={(e) => setEditForm({ ...editForm, taxDeduction: Number(e.target.value) })}
                                                />
                                            ) : (
                                                formatCurrency(salary.taxDeduction || 0)
                                            )}
                                        </td>
                                        <td>
                                            {editingId === salary.employeeId ? (
                                                <div className="action-buttons">
                                                    <button
                                                        className="btn btn-sm btn-success"
                                                        onClick={handleUpdate}
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-secondary"
                                                        onClick={() => setEditingId(null)}
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    className="btn btn-sm btn-secondary"
                                                    onClick={() => handleEdit(salary)}
                                                >
                                                    Edit
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Salary;
