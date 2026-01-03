import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateEmployeeMutation, useGetDepartmentsQuery } from '../../app/api/employeesApi';
import { FiUser, FiDollarSign, FiCheckCircle, FiChevronRight, FiChevronLeft, FiLock, FiCopy } from 'react-icons/fi';
import './AddEmployee.css';

const STEPS = [
    { id: 1, title: 'Identity', icon: <FiUser /> },
    { id: 2, title: 'Personal', icon: <FiUser /> },
    { id: 3, title: 'Salary', icon: <FiDollarSign /> },
    { id: 4, title: 'Review', icon: <FiCheckCircle /> }
];

export default function AddEmployee() {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [createEmployee, { isLoading }] = useCreateEmployeeMutation();
    const { data: departments } = useGetDepartmentsQuery();
    const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);

    const [formData, setFormData] = useState<any>({
        // Step 1: Identity
        firstName: '',
        lastName: '',
        email: '',
        role: 'EMPLOYEE',
        department: '',
        designation: '',
        dateOfJoining: new Date().toISOString().split('T')[0],
        company: 'DayFlow',

        // Step 2: Personal (Optional)
        phone: '',
        address: '',
        bio: '',
        skills: [],

        // Step 3: Salary
        annualCTC: '',
        monthlyWage: 0,
        yearlyWage: 0,
        taxDeduction: 0,
        components: {
            basic: 0,
            hra: 0,
            specialAllowance: 0,
            bonus: 0
        }
    });

    const handleChange = (e: any) => {
        const { name, value } = e.target;
        setFormData((prev: any) => ({ ...prev, [name]: value }));
    };

    const handleSalaryChange = (e: any) => {
        const { name, value } = e.target;
        if (name === 'annualCTC') {
            setFormData((prev: any) => ({ ...prev, annualCTC: value }));
        }
    };

    const calculateBreakdown = () => {
        const ctc = parseFloat(formData.annualCTC);
        if (!ctc || isNaN(ctc)) return;

        const monthlyWage = Math.round(ctc / 12);
        const basic = Math.round(ctc * 0.40);
        const hra = Math.round(ctc * 0.20);
        const specialAllowance = ctc - (basic + hra);

        let tax = 0;
        if (ctc > 500000) {
            tax = Math.round((ctc - 500000) * 0.10);
        }

        setFormData((prev: any) => ({
            ...prev,
            monthlyWage,
            yearlyWage: ctc,
            taxDeduction: tax,
            components: { basic, hra, specialAllowance, bonus: 0 }
        }));
    };

    const handleNext = () => {
        if (currentStep === 1) {
            if (!formData.firstName || !formData.lastName || !formData.email || !formData.department || !formData.designation) {
                alert("Please fill all required fields in Step 1.");
                return;
            }
        }
        if (currentStep < 4) setCurrentStep(curr => curr + 1);
    };

    const handlePrev = () => {
        if (currentStep > 1) setCurrentStep(curr => curr - 1);
    };

    const handleSubmit = async () => {
        try {
            const payload = {
                ...formData,
                phone: formData.phone || undefined,
                address: formData.address || undefined,
                bio: formData.bio || undefined,
                salary: formData.annualCTC ? {
                    monthlyWage: formData.monthlyWage,
                    yearlyWage: formData.yearlyWage,
                    components: formData.components,
                    taxDeduction: formData.taxDeduction
                } : undefined
            };

            const data = await createEmployee(payload).unwrap();

            // Set generated password to display success screen
            if (data.generatedPassword) {
                setGeneratedPassword(data.generatedPassword);
            } else {
                alert("Employee created!");
                navigate('/employees');
            }
        } catch (err: any) {
            console.error("Failed to create", err);
            alert(err?.data?.message || "Failed to create employee");
        }
    };

    const copyPassword = () => {
        if (generatedPassword) {
            navigator.clipboard.writeText(generatedPassword);
            alert("Password copied to clipboard!");
        }
    };

    if (generatedPassword) {
        return (
            <div className="add-employee-page">
                <div className="wizard-container">
                    <div className="card text-center p-8">
                        <div className="flex justify-center mb-4">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600 text-3xl">
                                <FiCheckCircle />
                            </div>
                        </div>
                        <h2 className="text-2xl font-bold mb-2">Employee Created Successfully!</h2>
                        <p className="text-secondary mb-6">Please share these credentials with the employee consistently.</p>

                        <div className="bg-muted p-6 rounded-lg border border-border max-w-md mx-auto mb-8">
                            <div className="mb-4">
                                <label className="block text-xs uppercase text-tertiary mb-1">Email</label>
                                <div className="font-mono text-lg">{formData.email}</div>
                            </div>
                            <div>
                                <label className="block text-xs uppercase text-tertiary mb-1">Temporary Password</label>
                                <div className="flex items-center justify-center gap-2">
                                    <span className="font-mono text-xl font-bold text-primary-500 tracking-wide">{generatedPassword}</span>
                                    <button className="btn btn-sm btn-ghost" onClick={copyPassword} title="Copy Password">
                                        <FiCopy />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <button className="btn btn-primary w-full max-w-xs" onClick={() => navigate('/employees')}>
                            Back to Employees
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="add-employee-page">
            <div className="wizard-container">
                <div className="wizard-header">
                    <h1>Onboard New Employee</h1>
                    <p>Enter details to creates a new employee profile and salary structure.</p>
                </div>

                {/* Stepper */}
                <div className="stepper">
                    {STEPS.map((step, idx) => {
                        const stepNum = idx + 1;
                        const isActive = stepNum === currentStep;
                        const isCompleted = stepNum < currentStep;
                        return (
                            <div key={step.id} className={`step-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}>
                                <div className="step-circle">
                                    {isCompleted ? <FiCheckCircle /> : stepNum}
                                </div>
                                <span className="step-label">{step.title}</span>
                                {idx < STEPS.length - 1 && <div className="step-line"></div>}
                            </div>
                        );
                    })}
                </div>

                <div className="wizard-content card">
                    {/* STEP 1: Identity */}
                    {currentStep === 1 && (
                        <div className="step-form fade-in">
                            <h3>Identity & Role</h3>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>First Name <span className="text-red-500">*</span></label>
                                    <input name="firstName" value={formData.firstName} onChange={handleChange} className="form-input" required placeholder="John" />
                                </div>
                                <div className="form-group">
                                    <label>Last Name <span className="text-red-500">*</span></label>
                                    <input name="lastName" value={formData.lastName} onChange={handleChange} className="form-input" required placeholder="Doe" />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Email Address <span className="text-red-500">*</span></label>
                                <input name="email" type="email" value={formData.email} onChange={handleChange} className="form-input" required placeholder="john.doe@company.com" />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Department <span className="text-red-500">*</span></label>
                                    <input name="department" value={formData.department} onChange={handleChange} className="form-input" list="depts" required placeholder="Engineering" />
                                    <datalist id="depts">
                                        {departments?.data?.map((d: string, i: number) => <option key={i} value={d} />)}
                                    </datalist>
                                </div>
                                <div className="form-group">
                                    <label>Designation <span className="text-red-500">*</span></label>
                                    <input name="designation" value={formData.designation} onChange={handleChange} className="form-input" required placeholder="Senior Developer" />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Role</label>
                                    <select name="role" value={formData.role} onChange={handleChange} className="form-input">
                                        <option value="EMPLOYEE">Employee</option>
                                        <option value="HR">HR</option>
                                        <option value="ADMIN">Admin</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Date of Joining</label>
                                    <input name="dateOfJoining" type="date" value={formData.dateOfJoining} onChange={handleChange} className="form-input" />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 2: Personal */}
                    {currentStep === 2 && (
                        <div className="step-form fade-in">
                            <h3>Personal Information (Optional)</h3>
                            <p className="text-sm text-secondary mb-4">You can skip these fields. The employee can fill them later.</p>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Phone Number</label>
                                    <input name="phone" value={formData.phone} onChange={handleChange} className="form-input" placeholder="+1 234 567 890" />
                                </div>
                                <div className="form-group">
                                    <label>Address</label>
                                    <input name="address" value={formData.address} onChange={handleChange} className="form-input" placeholder="City, Country" />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Bio</label>
                                <textarea name="bio" value={formData.bio} onChange={handleChange} className="form-input" rows={3} placeholder="Short bio..." />
                            </div>
                        </div>
                    )}

                    {/* STEP 3: Salary */}
                    {currentStep === 3 && (
                        <div className="step-form fade-in">
                            <h3>Salary Structure</h3>
                            <div className="salary-calculator-box">
                                <div className="form-group">
                                    <label>Annual Cost to Company (CTC) <span className="text-red-500">*</span></label>
                                    <div className="input-group">
                                        <span className="input-prefix">$</span>
                                        <input
                                            name="annualCTC"
                                            type="number"
                                            value={formData.annualCTC}
                                            onChange={handleSalaryChange}
                                            className="form-input text-lg font-bold"
                                            placeholder="e.g. 60000"
                                        />
                                        <button className="btn btn-secondary" onClick={calculateBreakdown} type="button">
                                            <FiDollarSign /> Calculate Breakdown
                                        </button>
                                    </div>
                                    <p className="text-xs text-secondary mt-1">Enter annual amount to auto-calculate components.</p>
                                </div>

                                {formData.yearlyWage > 0 && (
                                    <div className="salary-breakdown mt-6 p-4 bg-muted rounded-lg border border-border">
                                        <h4 className="font-semibold mb-3">Estimated Breakdown</h4>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="breakdown-item">
                                                <span className="label">Monthly Wage</span>
                                                <span className="val text-success font-bold">${formData.monthlyWage.toLocaleString()}</span>
                                            </div>
                                            <div className="breakdown-item">
                                                <span className="label">Basic (40%)</span>
                                                <span className="val">${formData.components.basic.toLocaleString()}</span>
                                            </div>
                                            <div className="breakdown-item">
                                                <span className="label">HRA (20%)</span>
                                                <span className="val">${formData.components.hra.toLocaleString()}</span>
                                            </div>
                                            <div className="breakdown-item">
                                                <span className="label">Special Allowance</span>
                                                <span className="val">${formData.components.specialAllowance.toLocaleString()}</span>
                                            </div>
                                            <div className="breakdown-item col-span-2 border-t pt-2 mt-2">
                                                <span className="label">Est. Tax Deduction</span>
                                                <span className="val text-red-500">-${formData.taxDeduction.toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* STEP 4: Review */}
                    {currentStep === 4 && (
                        <div className="step-form fade-in">
                            <h3>Review & Create</h3>
                            <div className="review-card">
                                <div className="review-section">
                                    <h4>Identity</h4>
                                    <div className="review-grid">
                                        <div className="r-item"><label>Name</label><span>{formData.firstName} {formData.lastName}</span></div>
                                        <div className="r-item"><label>Email</label><span>{formData.email}</span></div>
                                        <div className="r-item"><label>Role</label><span className="badge badge-neutral">{formData.role}</span></div>
                                        <div className="r-item"><label>Dept</label><span>{formData.department}</span></div>
                                    </div>
                                </div>
                                <div className="review-section mt-4 pt-4 border-t">
                                    <h4>Compensation</h4>
                                    <div className="review-grid">
                                        <div className="r-item"><label>CTC</label><span className="text-xl font-bold">${formData.yearlyWage.toLocaleString()}</span></div>
                                        <div className="r-item"><label>Monthly</label><span>${formData.monthlyWage.toLocaleString()}</span></div>
                                    </div>
                                </div>
                            </div>

                            <div className="alert alert-info mt-4 flex items-center gap-2">
                                <FiLock /> Password will be auto-generated and shown after creation.
                            </div>
                        </div>
                    )}

                    {/* Footer Actions */}
                    <div className="wizard-footer">
                        <button className="btn btn-secondary" onClick={handlePrev} disabled={currentStep === 1}>
                            <FiChevronLeft /> Back
                        </button>

                        {currentStep < 4 ? (
                            <button className="btn btn-primary" onClick={handleNext}>
                                Next <FiChevronRight />
                            </button>
                        ) : (
                            <button className="btn btn-primary" onClick={handleSubmit} disabled={isLoading}>
                                {isLoading ? 'Creating...' : 'Create Employee'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
