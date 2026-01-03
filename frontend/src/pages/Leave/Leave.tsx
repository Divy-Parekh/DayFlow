import { useState } from 'react';
import { useAppSelector } from '../../hooks/useRedux';
import {
    useGetMyLeavesQuery,
    useGetLeaveBalanceQuery,
    useCreateLeaveMutation,
    useCancelLeaveMutation,
    useGetAllLeavesQuery,
    useApproveLeaveMutation,
    useRejectLeaveMutation,
} from '../../app/api/leavesApi';
import './Leave.css';

export function Leave() {
    const { user } = useAppSelector((state) => state.auth);
    const [activeTab, setActiveTab] = useState<'my' | 'all' | 'new'>('my');
    const [formData, setFormData] = useState({
        type: 'PAID',
        startDate: '',
        endDate: '',
        reason: '',
    });
    const [error, setError] = useState('');

    const isAdmin = user?.role === 'ADMIN';
    const isHR = user?.role === 'HR';
    const canManageLeaves = isAdmin || isHR;

    const { data: myLeaves, refetch: refetchMyLeaves } = useGetMyLeavesQuery({ page: 1 });
    const { data: leaveBalance } = useGetLeaveBalanceQuery({});
    const { data: allLeaves, refetch: refetchAllLeaves } = useGetAllLeavesQuery(
        { page: 1 },
        { skip: !canManageLeaves }
    );

    const [createLeave, { isLoading: isCreating }] = useCreateLeaveMutation();
    const [cancelLeave] = useCancelLeaveMutation();
    const [approveLeave] = useApproveLeaveMutation();
    const [rejectLeave] = useRejectLeaveMutation();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            await createLeave(formData).unwrap();
            setFormData({ type: 'PAID', startDate: '', endDate: '', reason: '' });
            setActiveTab('my');
            refetchMyLeaves();
        } catch (err: any) {
            console.error('Failed to create leave:', err);
            setError(err?.data?.message || 'Failed to submit leave request. Please overlap or quota limits.');
        }
    };

    const handleCancel = async (id: string) => {
        if (window.confirm('Are you sure you want to cancel this leave request?')) {
            try {
                await cancelLeave(id).unwrap();
                refetchMyLeaves();
            } catch (error) {
                console.error('Failed to cancel leave:', error);
            }
        }
    };

    const handleApprove = async (id: string) => {
        try {
            await approveLeave({ id }).unwrap();
            refetchAllLeaves();
        } catch (error) {
            console.error('Failed to approve leave:', error);
        }
    };

    const handleReject = async (id: string) => {
        const remarks = window.prompt('Enter rejection reason (optional):');
        try {
            await rejectLeave({ id, remarks: remarks || undefined }).unwrap();
            refetchAllLeaves();
        } catch (error) {
            console.error('Failed to reject leave:', error);
        }
    };

    const getStatusBadge = (status: string) => {
        const badges: Record<string, string> = {
            PENDING: 'badge-warning',
            APPROVED: 'badge-success',
            REJECTED: 'badge-error',
        };
        return badges[status] || 'badge-neutral';
    };

    const balance = leaveBalance?.data;

    return (
        <div className="leave-page">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Leave Management</h1>
                    <p className="page-subtitle">Request and manage your leaves</p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => setActiveTab('new')}
                >
                    + New Request
                </button>
            </div>

            {/* Leave Balance */}
            <div className="leave-balance-cards">
                <div className="balance-card">
                    <div className="balance-icon">💼</div>
                    <div className="balance-info">
                        <span className="balance-value">{balance?.balance?.paid || 0}</span>
                        <span className="balance-label">Paid Leave</span>
                    </div>
                    <span className="balance-total">/{balance?.total?.paid || 0}</span>
                </div>
                <div className="balance-card">
                    <div className="balance-icon">🏥</div>
                    <div className="balance-info">
                        <span className="balance-value">{balance?.balance?.sick || 0}</span>
                        <span className="balance-label">Sick Leave</span>
                    </div>
                    <span className="balance-total">/{balance?.total?.sick || 0}</span>
                </div>
                <div className="balance-card">
                    <div className="balance-icon">☕</div>
                    <div className="balance-info">
                        <span className="balance-value">{balance?.balance?.casual || 0}</span>
                        <span className="balance-label">Casual Leave</span>
                    </div>
                    <span className="balance-total">/{balance?.total?.casual || 0}</span>
                </div>
            </div>

            {/* Tabs */}
            <div className="tabs">
                <button
                    className={`tab ${activeTab === 'my' ? 'active' : ''}`}
                    onClick={() => setActiveTab('my')}
                >
                    My Leaves
                </button>
                {canManageLeaves && (
                    <button
                        className={`tab ${activeTab === 'all' ? 'active' : ''}`}
                        onClick={() => setActiveTab('all')}
                    >
                        All Requests
                    </button>
                )}
                <button
                    className={`tab ${activeTab === 'new' ? 'active' : ''}`}
                    onClick={() => setActiveTab('new')}
                >
                    New Request
                </button>
            </div>

            {/* New Leave Form */}
            {activeTab === 'new' && (
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Apply for Leave</h3>
                    </div>
                    <form className="leave-form" onSubmit={handleSubmit}>
                        {error && (
                            <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4 text-sm">
                                ⚠️ {error}
                            </div>
                        )}
                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Leave Type</label>
                                <select
                                    className="form-select"
                                    value={formData.type}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    required
                                >
                                    <option value="PAID">Paid Leave</option>
                                    <option value="SICK">Sick Leave</option>
                                    <option value="CASUAL">Casual Leave</option>
                                    <option value="UNPAID">Unpaid Leave</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Start Date</label>
                                <input
                                    type="date"
                                    className="form-input"
                                    value={formData.startDate}
                                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                    min={new Date().toISOString().split('T')[0]}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">End Date</label>
                                <input
                                    type="date"
                                    className="form-input"
                                    value={formData.endDate}
                                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                    min={formData.startDate || new Date().toISOString().split('T')[0]}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Reason</label>
                            <textarea
                                className="form-textarea"
                                rows={3}
                                placeholder="Enter reason for leave..."
                                value={formData.reason}
                                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                            />
                        </div>

                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={() => setActiveTab('my')}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={isCreating}>
                                {isCreating ? 'Submitting...' : 'Submit Request'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* My Leaves Table */}
            {activeTab === 'my' && (
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">My Leave Requests</h3>
                    </div>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Type</th>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Reason</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {myLeaves?.data?.leaves?.map((leave) => (
                                    <tr key={leave.id}>
                                        <td>
                                            <span className="leave-type-badge">{leave.type}</span>
                                        </td>
                                        <td>{new Date(leave.startDate).toLocaleDateString()}</td>
                                        <td>{new Date(leave.endDate).toLocaleDateString()}</td>
                                        <td>{leave.reason || '-'}</td>
                                        <td>
                                            <span className={`badge ${getStatusBadge(leave.status)}`}>
                                                {leave.status}
                                            </span>
                                        </td>
                                        <td>
                                            {leave.status === 'PENDING' && (
                                                <button
                                                    className="btn btn-sm btn-ghost"
                                                    onClick={() => handleCancel(leave.id)}
                                                >
                                                    Cancel
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {!myLeaves?.data?.leaves?.length && (
                                    <tr>
                                        <td colSpan={6} className="text-center text-secondary">
                                            No leave requests found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* All Leaves Table (Admin/HR) */}
            {activeTab === 'all' && canManageLeaves && (
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">All Leave Requests</h3>
                    </div>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Employee</th>
                                    <th>Type</th>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {allLeaves?.data?.leaves?.map((leave) => (
                                    <tr key={leave.id}>
                                        <td>
                                            <div className="employee-cell">
                                                <span className="avatar avatar-sm">
                                                    {leave.employee?.firstName?.[0]}{leave.employee?.lastName?.[0]}
                                                </span>
                                                <div>
                                                    <div>{leave.employee?.firstName} {leave.employee?.lastName}</div>
                                                    <div className="text-secondary text-sm">
                                                        {leave.employee?.user?.employeeId}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="leave-type-badge">{leave.type}</span>
                                        </td>
                                        <td>{new Date(leave.startDate).toLocaleDateString()}</td>
                                        <td>{new Date(leave.endDate).toLocaleDateString()}</td>
                                        <td>
                                            <span className={`badge ${getStatusBadge(leave.status)}`}>
                                                {leave.status}
                                            </span>
                                        </td>
                                        <td>
                                            {leave.status === 'PENDING' && (
                                                <div className="action-buttons">
                                                    <button
                                                        className="btn btn-sm btn-success"
                                                        onClick={() => handleApprove(leave.id)}
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-danger"
                                                        onClick={() => handleReject(leave.id)}
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {!allLeaves?.data?.leaves?.length && (
                                    <tr>
                                        <td colSpan={6} className="text-center text-secondary">
                                            No leave requests found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Leave;
