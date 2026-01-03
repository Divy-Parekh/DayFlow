// Retaining native fetch

const BASE_URL = 'http://localhost:3000/api';

async function main() {
    console.log('🔄 Testing Leave Request...');

    // 1. Login
    console.log('🔑 Logging in...');
    // Login as Employee (John Doe - the one who usually requests leave)
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: 'john.doe@dayflow.com',
            password: 'password@123'
        })
    });

    const loginData = await loginRes.json();
    if (!loginData.success) {
        console.error('❌ Login failed:', loginData);
        return;
    }

    const token = loginData.data.token;
    console.log('✅ Login successful. Token obtained.');

    // 2. Create Leave Request
    // IMPORTANT: Using exact format YYYY-MM-DD that frontend likely sends to check parsing
    const startDate = '2024-12-25'; // Ensure this is in the future relative to logic or use dynamic
    // Let's use dynamic future dates
    const now = new Date();
    now.setDate(now.getDate() + 30);
    const futureStart = now.toISOString().split('T')[0];

    const end = new Date(now);
    end.setDate(end.getDate() + 2);
    const futureEnd = end.toISOString().split('T')[0];

    const leaveData = {
        type: 'PAID',
        startDate: futureStart,
        endDate: futureEnd,
        reason: 'Debug leave request via script'
    };

    console.log('📝 Creating leave request:', leaveData);

    const leaveRes = await fetch(`${BASE_URL}/leaves`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(leaveData)
    });

    const leaveResult = await leaveRes.json();
    console.log('Result:', JSON.stringify(leaveResult, null, 2));
}

main();
