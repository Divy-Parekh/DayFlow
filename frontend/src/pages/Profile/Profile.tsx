import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAppSelector } from '../../hooks/useRedux';
import { useGetEmployeeByIdQuery, useUpdateEmployeeMutation } from '../../app/api/employeesApi';
import {
    FiUser, FiDollarSign, FiLock, FiShield, FiEdit2, FiSave, FiX,
    FiMail, FiPhone, FiMapPin, FiBriefcase, FiCalendar, FiAward, FiLayers
} from 'react-icons/fi';
import './Profile.css';

export function Profile() {
    const { id } = useParams<{ id: string }>();
    const { user: currentUser } = useAppSelector((state) => state.auth);

    // Determine which ID to fetch: URL param or Current User
    // If no ID in params, use current user's ID
    const targetId = id || currentUser?.id;

    const { data: profileData, isLoading, error, refetch } = useGetEmployeeByIdQuery(targetId!, {
        skip: !targetId
    });

    const [updateEmployee, { isLoading: isUpdating }] = useUpdateEmployeeMutation();

    // Tabs
    const [activeTab, setActiveTab] = useState<'resume' | 'salary' | 'private' | 'security'>('resume');

    // Edit Mode
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<any>({});

    const employee = profileData?.data?.employee;
    const user = profileData?.data; // The user object wrapping employee

    // Permissions
    const isSelf = currentUser?.id === targetId;
    const isAdmin = currentUser?.role === 'ADMIN';
    const isHR = currentUser?.role === 'HR';
    const canEdit = isSelf || isAdmin || isHR;

    // Check if salary data is available (backend filters it for unauthorized users)
    // And also verify role permissions explicitly on frontend for UX
    const canViewSalary = (isAdmin || isHR || isSelf) && !!employee?.salary;

    // Initialize Form Data
    useEffect(() => {
        if (employee) {
            setFormData({
                bio: employee.bio || '',
                skills: employee.skills || [],
                certificates: employee.certificates || [],
                phone: employee.phone || '',
                address: employee.address || '',
                // Admin/HR might edit more, but for now focus on requested fields
            });
        }
    }, [employee]);

    if (isLoading) return <div className="p-8 text-center">Loading profile...</div>;
    if (error) return <div className="p-8 text-center text-red-500">Error loading profile. You may not have permission to view this.</div>;
    if (!employee || !user) return <div className="p-8 text-center">Profile not found.</div>;

    const handleSave = async () => {
        try {
            await updateEmployee({
                id: targetId!,
                data: formData
            }).unwrap();
            setIsEditing(false);
            refetch();
        } catch (err) {
            console.error("Failed to update profile", err);
            alert("Failed to update profile");
        }
    };

    const handleSkillChange = (idx: number, val: string) => {
        const newSkills = [...(formData.skills || [])];
        newSkills[idx] = val;
        setFormData({ ...formData, skills: newSkills });
    };

    const addSkill = () => {
        setFormData({ ...formData, skills: [...(formData.skills || []), ''] });
    };

    const removeSkill = (idx: number) => {
        const newSkills = [...(formData.skills || [])];
        newSkills.splice(idx, 1);
        setFormData({ ...formData, skills: newSkills });
    };

    return (
        <div className="profile-page">
            <div className="profile-header-card">
                <div className="profile-cover"></div>
                <div className="profile-header-content">
                    <div className="profile-avatar-section">
                        <div className="profile-avatar">
                            {employee.firstName?.[0]}{employee.lastName?.[0]}
                        </div>
                        {/* Green dot removed as requested */}
                    </div>

                    <div className="profile-info-main">
                        <div className="profile-name-row">
                            <h1>{employee.firstName} {employee.lastName}</h1>
                            {canEdit && !isEditing && (
                                <button className="btn-icon" onClick={() => setIsEditing(true)} title="Edit Profile">
                                    <FiEdit2 />
                                </button>
                            )}
                            {isEditing && (
                                <div className="edit-actions">
                                    <button className="btn btn-sm btn-primary" onClick={handleSave} disabled={isUpdating}>
                                        <FiSave /> Save
                                    </button>
                                    <button className="btn btn-sm btn-ghost" onClick={() => setIsEditing(false)}>
                                        <FiX /> Cancel
                                    </button>
                                </div>
                            )}
                        </div>
                        <p className="profile-role">{employee.designation} • {employee.department}</p>
                        <div className="profile-meta">
                            <span><FiMail /> {user.email}</span>
                            <span><FiBriefcase /> {user.employeeId}</span>
                            <span><FiCalendar /> Joined {new Date(employee.dateOfJoining).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>

                {/* Tabs Navigation */}
                <div className="profile-tabs">
                    <button
                        className={`tab-btn ${activeTab === 'resume' ? 'active' : ''}`}
                        onClick={() => setActiveTab('resume')}
                    >
                        <FiUser /> Resume
                    </button>

                    {canViewSalary && (
                        <button
                            className={`tab-btn ${activeTab === 'salary' ? 'active' : ''}`}
                            onClick={() => setActiveTab('salary')}
                        >
                            <FiDollarSign /> Salary
                        </button>
                    )}

                    <button
                        className={`tab-btn ${activeTab === 'private' ? 'active' : ''}`}
                        onClick={() => setActiveTab('private')}
                    >
                        <FiLock /> Private Info
                    </button>

                    <button
                        className={`tab-btn ${activeTab === 'security' ? 'active' : ''}`}
                        onClick={() => setActiveTab('security')}
                    >
                        <FiShield /> Security
                    </button>
                </div>
            </div>

            <div className="profile-content">
                {/* RESUME TAB */}
                {activeTab === 'resume' && (
                    <div className="profile-section fade-in">
                        <div className="section-card">
                            <h3><FiUser /> Bio</h3>
                            {isEditing ? (
                                <textarea
                                    className="form-textarea w-full"
                                    value={formData.bio}
                                    onChange={e => setFormData({ ...formData, bio: e.target.value })}
                                    placeholder="Tell us about yourself..."
                                    rows={4}
                                />
                            ) : (
                                <p className="text-secondary">{employee.bio || "No bio added yet."}</p>
                            )}
                        </div>

                        <div className="section-card mt-6">
                            <h3><FiLayers /> Skills</h3>
                            <div className="skills-container">
                                {isEditing ? (
                                    <div className="skills-edit">
                                        {(formData.skills || []).map((skill: string, idx: number) => (
                                            <div key={idx} className="skill-input-group">
                                                <input
                                                    value={skill}
                                                    onChange={e => handleSkillChange(idx, e.target.value)}
                                                    className="form-input"
                                                />
                                                <button onClick={() => removeSkill(idx)} className="text-red-500"><FiX /></button>
                                            </div>
                                        ))}
                                        <button onClick={addSkill} className="btn btn-sm btn-outline">+ Add Skill</button>
                                    </div>
                                ) : (
                                    <div className="skills-list">
                                        {(employee.skills as string[] || []).length > 0 ? (
                                            (employee.skills as string[]).map((skill, idx) => (
                                                <span key={idx} className="skill-tag">{skill}</span>
                                            ))
                                        ) : (
                                            <p className="text-secondary">No skills listed.</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="section-card mt-6">
                            <h3><FiAward /> Certificates</h3>
                            <p className="text-secondary">Certificate management coming soon.</p>
                        </div>
                    </div>
                )}

                {/* SALARY TAB (Admin/HR Only) */}
                {activeTab === 'salary' && canViewSalary && (
                    <div className="profile-section fade-in">
                        <div className="section-card">
                            <h3><FiDollarSign /> Salary Breakdown</h3>
                            {employee.salary ? (
                                <div className="salary-details">
                                    <div className="salary-grid">
                                        <div className="salary-item">
                                            <span className="label">Monthly Wage</span>
                                            <span className="value text-success">${employee.salary.monthlyWage.toLocaleString()}</span>
                                        </div>
                                        <div className="salary-item">
                                            <span className="label">Yearly CTC</span>
                                            <span className="value">${employee.salary.yearlyWage.toLocaleString()}</span>
                                        </div>
                                        <div className="salary-item">
                                            <span className="label">Tax Deduction</span>
                                            <span className="value text-error">-${employee.salary.taxDeduction?.toLocaleString() || 0}</span>
                                        </div>
                                    </div>

                                    <div className="salary-components mt-6">
                                        <h4>Components</h4>
                                        <div className="table-responsive">
                                            <table className="table w-full">
                                                <thead>
                                                    <tr>
                                                        <th>Component</th>
                                                        <th>Amount</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {/* Assuming components is stored as JSON object {Basic: 1000, HRA: 500} */}
                                                    {Object.entries(employee.salary.components as Record<string, number> || {}).map(([key, val]) => (
                                                        <tr key={key}>
                                                            <td>{key}</td>
                                                            <td>${val.toLocaleString()}</td>
                                                        </tr>
                                                    ))}
                                                    {(!employee.salary.components || Object.keys(employee.salary.components).length === 0) && (
                                                        <tr><td colSpan={2}>No detailed components configured.</td></tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="alert alert-warning">Salary not configured for this employee.</div>
                            )}
                        </div>
                    </div>
                )}

                {/* PRIVATE INFO TAB */}
                {activeTab === 'private' && (
                    <div className="profile-section fade-in">
                        <div className="section-card">
                            <h3><FiLock /> Private Information</h3>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Phone Number</label>
                                    {isEditing ? (
                                        <input
                                            value={formData.phone}
                                            onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                            className="form-input"
                                        />
                                    ) : (
                                        <div className="flex items-center gap-2"><FiPhone /> {employee.phone || 'N/A'}</div>
                                    )}
                                </div>
                                <div className="form-group">
                                    <label>Address</label>
                                    {isEditing ? (
                                        <textarea
                                            value={formData.address}
                                            onChange={e => setFormData({ ...formData, address: e.target.value })}
                                            className="form-input"
                                            rows={2}
                                        />
                                    ) : (
                                        <div className="flex items-center gap-2"><FiMapPin /> {employee.address || 'N/A'}</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* SECURITY TAB */}
                {activeTab === 'security' && (
                    <div className="profile-section fade-in">
                        <div className="section-card">
                            <h3><FiShield /> Security Settings</h3>
                            <div className="security-actions">
                                <div className="security-item">
                                    <div>
                                        <strong>Change Password</strong>
                                        <p className="text-sm text-secondary">Update your password regularly to keep your account secure.</p>
                                    </div>
                                    <button className="btn btn-outline">Update</button>
                                </div>
                                <div className="security-item mt-4">
                                    <div>
                                        <strong>Two-Factor Authentication</strong>
                                        <p className="text-sm text-secondary">Add an extra layer of security to your account.</p>
                                    </div>
                                    <button className="btn btn-outline" disabled>Enable (Coming Soon)</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Profile;
