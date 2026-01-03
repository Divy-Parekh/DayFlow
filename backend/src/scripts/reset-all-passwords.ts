import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🔄 Starting password reset for all users...');

    try {
        const users = await prisma.user.findMany();
        console.log(`Found ${users.length} users.`);

        const defaultPassword = 'password@123';
        const passwordHash = await bcrypt.hash(defaultPassword, 12);

        for (const user of users) {
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    passwordHash: passwordHash,
                    tempPassword: defaultPassword
                }
            });
            console.log(`✅ Updated user: ${user.email}`);
        }

        console.log('🎉 All passwords have been reset to:', defaultPassword);
    } catch (error) {
        console.error('❌ Error updating passwords:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
