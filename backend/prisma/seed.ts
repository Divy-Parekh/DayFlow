import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting seed...');

    // Create Admin User
    const adminPasswordHash = await bcrypt.hash('Admin@123', 12);

    const adminUser = await prisma.user.upsert({
        where: { email: 'admin@dayflow.com' },
        update: {},
        create: {
            employeeId: 'DFAD20240001',
            email: 'admin@dayflow.com',
            passwordHash: adminPasswordHash,
            role: 'ADMIN',
            isActive: true,
            employee: {
                create: {
                    firstName: 'Admin',
                    lastName: 'User',
                    company: 'DayFlow',
                    department: 'Administration',
                    designation: 'System Administrator',
                    phone: '+1234567890',
                    dateOfJoining: new Date('2024-01-01'),
                }
            }
        },
        include: { employee: true }
    });

    console.log('✅ Created admin user:', adminUser.email);

    // Create HR User
    const hrPasswordHash = await bcrypt.hash('Hr@12345', 12);

    const hrUser = await prisma.user.upsert({
        where: { email: 'hr@dayflow.com' },
        update: {},
        create: {
            employeeId: 'DFHR20240002',
            email: 'hr@dayflow.com',
            passwordHash: hrPasswordHash,
            role: 'HR',
            isActive: true,
            employee: {
                create: {
                    firstName: 'HR',
                    lastName: 'Manager',
                    company: 'DayFlow',
                    department: 'Human Resources',
                    designation: 'HR Manager',
                    phone: '+1234567891',
                    dateOfJoining: new Date('2024-01-15'),
                }
            }
        },
        include: { employee: true }
    });

    console.log('✅ Created HR user:', hrUser.email);

    // Create Sample Employee
    const empPasswordHash = await bcrypt.hash('Emp@12345', 12);

    const employeeUser = await prisma.user.upsert({
        where: { email: 'john.doe@dayflow.com' },
        update: {},
        create: {
            employeeId: 'DFJD20240003',
            email: 'john.doe@dayflow.com',
            passwordHash: empPasswordHash,
            role: 'EMPLOYEE',
            isActive: true,
            employee: {
                create: {
                    firstName: 'John',
                    lastName: 'Doe',
                    company: 'DayFlow',
                    department: 'Engineering',
                    designation: 'Software Developer',
                    phone: '+1234567892',
                    dateOfJoining: new Date('2024-02-01'),
                }
            }
        },
        include: { employee: true }
    });

    console.log('✅ Created employee user:', employeeUser.email);

    // Create Salary for Employee
    if (employeeUser.employee) {
        await prisma.salary.upsert({
            where: { employeeId: employeeUser.employee.id },
            update: {},
            create: {
                employeeId: employeeUser.employee.id,
                monthlyWage: 75000,
                yearlyWage: 900000,
                components: {
                    basic: 45000,
                    hra: 18000,
                    da: 7500,
                    specialAllowance: 4500
                },
                pfRate: 12,
                taxDeduction: 7500
            }
        });
        console.log('✅ Created salary for:', employeeUser.email);
    }

    // Create some sample attendance records
    const today = new Date();
    const employee = employeeUser.employee;

    if (employee) {
        for (let i = 1; i <= 5; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);

            // Skip weekends
            if (date.getDay() === 0 || date.getDay() === 6) continue;

            const checkIn = new Date(date);
            checkIn.setHours(9, 0, 0, 0);

            const checkOut = new Date(date);
            checkOut.setHours(18, 0, 0, 0);

            await prisma.attendance.upsert({
                where: {
                    employeeId_date: {
                        employeeId: employee.id,
                        date: new Date(date.toISOString().split('T')[0])
                    }
                },
                update: {},
                create: {
                    employeeId: employee.id,
                    date: new Date(date.toISOString().split('T')[0]),
                    checkIn,
                    checkOut,
                    workHours: 9,
                    status: 'PRESENT'
                }
            });
        }
        console.log('✅ Created sample attendance records');
    }

    console.log('🎉 Seed completed successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('Admin: admin@dayflow.com / Admin@123');
    console.log('HR: hr@dayflow.com / Hr@12345');
    console.log('Employee: john.doe@dayflow.com / Emp@12345');
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
