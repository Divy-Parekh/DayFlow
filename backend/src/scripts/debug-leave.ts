import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:3000/api';

async function main() {
    console.log('🔄 Testing Leave Request...');

    // 1. Login
    console.log('🔑 Logging in...');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: 'admin@dayflow.com',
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
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 10); // 10 days from now
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 2);

    const leaveData = {
        type: 'PAID',
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
        reason: 'Debug leave request'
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
