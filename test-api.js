const http = require('http');

const PORT = process.env.PORT || 5000;
const HOST = '127.0.0.1';

async function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: HOST,
        port: PORT,
        path,
        method: options.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {}),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            resolve({ status: res.statusCode, headers: res.headers, body: parsed, raw: data });
          } catch (e) {
            resolve({ status: res.statusCode, headers: res.headers, body: null, raw: data, parseError: e.message });
          }
        });
      }
    );

    req.on('error', reject);
    if (options.body) {
      req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('=======================================================');
  console.log(' PRIME TAXI ONE WAY — BACKEND INTEGRATION TEST SUITE');
  console.log(` Target Host: http://${HOST}:${PORT}`);
  console.log('=======================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(name, condition, extra = '') {
    if (condition) {
      console.log(`[PASS] ${name}`);
      passed++;
    } else {
      console.error(`[FAIL] ${name} ${extra}`);
      failed++;
    }
  }

  try {
    // 1. Health Check
    const health = await request('/api/health');
    assert('1. GET /api/health (200 OK + valid JSON)', health.status === 200 && health.body?.status === 'healthy');

    // 2. Customer Booking Submission
    const booking = await request('/api/bookings', {
      method: 'POST',
      body: {
        customerName: 'Sidharth Kumar',
        mobileNumber: '9876543210',
        serviceType: 'outstation',
        vehicleCategory: 'SUV',
        pickupLocation: 'Patna Junction Railway Station',
        dropLocation: 'Hajipur Main Road',
        journeyDate: '2026-12-01',
        pickupTime: '09:30',
        passengers: 4,
        tripType: 'one-way',
      },
    });
    assert(
      '2. POST /api/bookings (201 Created + referenceId PTOW-*)',
      booking.status === 201 && booking.body?.booking?.referenceId?.startsWith('PTOW-')
    );
    assert(
      '3. Dual Owner WhatsApp URLs Generated',
      !!booking.body?.whatsappUrls?.owner1 && !!booking.body?.whatsappUrls?.owner2
    );

    // 4. Owner 1 Login (Rajeev Kumar)
    const login1 = await request('/api/admin/login', {
      method: 'POST',
      body: {
        mobileNumber: '9153711640',
        password: 'Rapak@123',
      },
    });
    assert(
      '4. POST /api/admin/login (Rajeev Kumar 9153711640 -> 200 OK + JWT)',
      login1.status === 200 && login1.body?.owner?.name === 'Rajeev Kumar' && !!login1.body?.token
    );

    // 5. Owner 2 Login (Deepak Kumar)
    const login2 = await request('/api/admin/login', {
      method: 'POST',
      body: {
        mobileNumber: '9327367770',
        password: 'Rapak@123',
      },
    });
    assert(
      '5. POST /api/admin/login (Deepak Kumar 9327367770 -> 200 OK + JWT)',
      login2.status === 200 && login2.body?.owner?.name === 'Deepak Kumar' && !!login2.body?.token
    );

    // 6. Invalid Password Security Check
    const loginFail = await request('/api/admin/login', {
      method: 'POST',
      body: {
        mobileNumber: '9153711640',
        password: 'WrongPassword123',
      },
    });
    assert('6. Invalid Password (401 Unauthorized + valid JSON error)', loginFail.status === 401 && loginFail.body?.success === false);

    // 7. Empty Body Validation Check
    const emptyBooking = await request('/api/bookings', {
      method: 'POST',
      body: {},
    });
    assert('7. Missing Required Fields (400 Bad Request + valid JSON error)', emptyBooking.status === 400 && emptyBooking.body?.success === false);

    // 8. Unknown API Route 404 Check
    const notFound = await request('/api/unmapped-endpoint-test');
    assert('8. Unknown Route (404 Not Found + valid JSON error)', notFound.status === 404 && notFound.body?.success === false);

    // 9. Vehicles List
    const vehicles = await request('/api/vehicles');
    assert('9. GET /api/vehicles (200 OK + vehicle array)', vehicles.status === 200 && Array.isArray(vehicles.body?.vehicles));

    // 10. Owner Contact Configuration
    const owners = await request('/api/config/owners');
    assert(
      '10. GET /api/config/owners (200 OK + owners config)',
      owners.status === 200 && owners.body?.owners?.owner1Phone === '9153711640'
    );

    console.log(`\n=======================================================`);
    console.log(` TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log(`=======================================================`);
    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
}

// Allow slight delay if starting from cold script
setTimeout(runTests, 1000);
