/**
 * Generate Employee ID
 * Format: [CompanyCode][FirstLastInitial][Year][Serial]
 * Example: DFJD20240001
 */
export function generateEmployeeId(
    company: string,
    firstName: string,
    lastName: string,
    year: number,
    serialNumber: number
): string {
    const companyCode = company.slice(0, 2).toUpperCase();
    const initials = (firstName[0] + lastName[0]).toUpperCase();
    const serial = String(serialNumber).padStart(4, '0');

    return `${companyCode}${initials}${year}${serial}`;
}

/**
 * Calculate work hours between check-in and check-out
 */
export function calculateWorkHours(checkIn: Date, checkOut: Date): number {
    const diffMs = checkOut.getTime() - checkIn.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);
    return Math.round(diffHours * 100) / 100; // Round to 2 decimal places
}

/**
 * Get current date without time (for date comparisons)
 */
export function getDateOnly(date: Date = new Date()): Date {
    return new Date(date.toISOString().split('T')[0]);
}

/**
 * Calculate number of days between two dates
 */
export function calculateDaysBetween(startDate: Date, endDate: Date): number {
    const start = getDateOnly(startDate);
    const end = getDateOnly(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
}

/**
 * Check if a date is a weekend
 */
export function isWeekend(date: Date): boolean {
    const day = date.getDay();
    return day === 0 || day === 6;
}

/**
 * Get working days in a month
 */
export function getWorkingDaysInMonth(year: number, month: number): number {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let workingDays = 0;

    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        if (!isWeekend(date)) {
            workingDays++;
        }
    }

    return workingDays;
}

/**
 * Generate a random password
 */
export function generateRandomPassword(length: number = 8): string {
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * charset.length);
        password += charset[randomIndex];
    }
    return password;
}
