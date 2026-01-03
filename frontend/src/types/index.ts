// User types
export type Role = 'ADMIN' | 'HR' | 'EMPLOYEE';

export interface User {
    id: string;
    email: string;
    employeeId: string;
    role: Role;
    employee: Employee | null;
}

export interface Employee {
    id: string;
    firstName: string;
    lastName: string;
    company: string;
    department: string;
    designation: string;
    managerId?: string;
    phone?: string;
    address?: string;
    bio?: string;
    skills?: string[] | any;
    certificates?: any;
    dateOfJoining: string;
    profileImage?: string;
    salary?: Salary;
    manager?: {
        id: string;
        firstName: string;
        lastName: string;
        designation: string;
    };
}

// Auth types
export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    user: User;
    token: string;
}

export interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

// Attendance types
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LEAVE' | 'HALF_DAY';

export interface AttendanceSession {
    id: string;
    attendanceId: string;
    checkIn: string;
    checkOut: string | null;
    type: 'WORK' | 'BREAK';
    duration: number | null;
}

export interface Attendance {
    id: string;
    employeeId: string;
    date: string;
    checkIn: string | null;
    checkOut: string | null;
    workHours: number | null;
    status: AttendanceStatus;
    notes?: string;
    sessions?: AttendanceSession[];
}

export interface AttendanceSummary {
    totalDays: number;
    present: number;
    absent: number;
    leave: number;
    halfDay: number;
    totalWorkHours: number;
    avgWorkHours: number;
}

// Leave types
export type LeaveType = 'PAID' | 'SICK' | 'UNPAID' | 'CASUAL';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Leave {
    id: string;
    employeeId: string;
    type: LeaveType;
    startDate: string;
    endDate: string;
    status: LeaveStatus;
    reason?: string;
    remarks?: string;
    attachmentUrl?: string;
    approvedBy?: string;
    employee?: Employee & { user: { employeeId: string; email: string } };
}

export interface LeaveBalance {
    year: number;
    balance: {
        paid: number;
        sick: number;
        casual: number;
    };
    used: {
        paid: number;
        sick: number;
        casual: number;
        unpaid: number;
    };
    total: {
        paid: number;
        sick: number;
        casual: number;
    };
}

// Salary types
export interface SalaryComponents {
    basic?: number;
    hra?: number;
    da?: number;
    specialAllowance?: number;
    bonus?: number;
}

export interface Salary {
    id: string;
    employeeId: string;
    monthlyWage: number;
    yearlyWage: number;
    components: SalaryComponents | null;
    pfRate: number | null;
    taxDeduction: number | null;
}

export interface Payslip {
    employee: {
        id: string;
        name: string;
        employeeId: string;
        department: string;
        designation: string;
    };
    period: {
        month: number;
        year: number;
        monthName: string;
    };
    attendance: {
        workingDays: number;
        presentDays: number;
        leaveDays: number;
        halfDays: number;
        absentDays: number;
        payableDays: number;
    };
    earnings: {
        monthlyWage: number;
        perDaySalary: number;
        grossSalary: number;
        components: SalaryComponents | null;
    };
    deductions: {
        pf: number;
        tax: number;
        total: number;
    };
    netSalary: number;
}

// API Response types
export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
    error?: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
