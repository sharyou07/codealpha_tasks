import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db';
import { seedDatabase } from './seed';
import createApp from '../app';
import http from 'http';

// Quick HTTP request helper using native fetch
const request = async (
  baseUrl: string,
  path: string,
  method: string = 'GET',
  body?: any,
  token?: string
): Promise<{ status: number; body: any }> => {
  const headers: any = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const data: any = await response.json().catch(() => ({}));
  return { status: response.status, body: data };
};

const runBackendTests = async () => {
  let server: http.Server | null = null;
  try {
    console.log('🧪 Starting Comprehensive Backend Test Suite...');
    
    // Connect & Seed
    await connectDB();
    await seedDatabase(false);

    // Start ephemeral test server on random port
    const app = createApp();
    server = app.listen(0);
    const address = server.address() as any;
    const baseUrl = `http://localhost:${address.port}/api`;
    console.log(`📡 Test server running at ${baseUrl}`);

    let passedTests = 0;
    const assert = (condition: boolean, testName: string, detail?: string) => {
      if (condition) {
        console.log(`  ✅ PASS: ${testName}`);
        passedTests++;
      } else {
        console.error(`  ❌ FAIL: ${testName}`);
        if (detail) console.error(`     Detail: ${detail}`);
        throw new Error(`Test failed: ${testName}`);
      }
    };

    // 1. Healthcheck
    console.log('\n--- 1. Healthcheck Endpoint ---');
    const healthRes = await request(baseUrl, '/health');
    assert(healthRes.status === 200 && healthRes.body.status === 'healthy', 'GET /api/health');

    // 2. Auth: Login with seeded user
    console.log('\n--- 2. Auth APIs ---');
    const userLoginRes = await request(baseUrl, '/auth/login', 'POST', {
      email: 'john@example.com',
      password: 'password123'
    });
    assert(userLoginRes.status === 200, 'POST /api/auth/login (User)');
    assert(!!userLoginRes.body.data.token, 'Token received for User');
    const userToken = userLoginRes.body.data.token;

    // Login as Organizer
    const orgLoginRes = await request(baseUrl, '/auth/login', 'POST', {
      email: 'organizer@example.com',
      password: 'password123'
    });
    assert(orgLoginRes.status === 200, 'POST /api/auth/login (Organizer)');
    const orgToken = orgLoginRes.body.data.token;

    // Login as Admin
    const adminLoginRes = await request(baseUrl, '/auth/login', 'POST', {
      email: 'admin@example.com',
      password: 'password123'
    });
    assert(adminLoginRes.status === 200, 'POST /api/auth/login (Admin)');
    const adminToken = adminLoginRes.body.data.token;

    // Auth: Register new test user
    const newUserRes = await request(baseUrl, '/auth/register', 'POST', {
      name: 'Test Candidate',
      email: `candidate_${Date.now()}@example.com`,
      password: 'password123',
      role: 'USER'
    });
    assert(newUserRes.status === 201, 'POST /api/auth/register (New User)');
    const candidateToken = newUserRes.body.data.token;

    // Auth: Get Profile (GET /api/auth/me)
    const meRes = await request(baseUrl, '/auth/me', 'GET', undefined, candidateToken);
    assert(meRes.status === 200 && meRes.body.data.user.role === 'USER', 'GET /api/auth/me');

    // 3. Events: List and Filters
    console.log('\n--- 3. Event APIs ---');
    const allEventsRes = await request(baseUrl, '/events');
    assert(allEventsRes.status === 200, 'GET /api/events');
    assert(allEventsRes.body.data.events.length >= 5, 'Returns all seeded events');

    const firstEvent = allEventsRes.body.data.events[0];
    const eventId = firstEvent._id;

    // Event search
    const searchRes = await request(baseUrl, '/events?search=Hackathon');
    assert(
      searchRes.status === 200 &&
        searchRes.body.data.events.some((e: any) => e.title.includes('Hackathon')),
      'GET /api/events?search=Hackathon'
    );

    // Event category filter
    const catRes = await request(baseUrl, '/events?category=Workshop');
    assert(
      catRes.status === 200 &&
        catRes.body.data.events.every((e: any) => e.category.toLowerCase() === 'workshop'),
      'GET /api/events?category=Workshop'
    );

    // Get Event Details with Auth (checks isRegistered status)
    const eventDetailRes = await request(baseUrl, `/events/${eventId}`, 'GET', undefined, candidateToken);
    assert(eventDetailRes.status === 200, `GET /api/events/:id`);
    assert(eventDetailRes.body.data.isRegistered === false, 'Candidate is not yet registered');

    // 4. Registration Flow
    console.log('\n--- 4. Registration Flow & Business Logic ---');
    // Register candidate for event
    const regRes = await request(
      baseUrl,
      `/events/${eventId}/register`,
      'POST',
      undefined,
      candidateToken
    );
    assert(regRes.status === 201, 'POST /api/events/:eventId/register (Success)');

    // Duplicate Registration Prevention
    const dupRes = await request(
      baseUrl,
      `/events/${eventId}/register`,
      'POST',
      undefined,
      candidateToken
    );
    assert(dupRes.status === 409, 'POST /api/events/:eventId/register (Duplicate prevention -> 409)');

    // Verify registration status endpoint
    const statusRes = await request(
      baseUrl,
      `/events/${eventId}/registration-status`,
      'GET',
      undefined,
      candidateToken
    );
    assert(
      statusRes.status === 200 && statusRes.body.data.registered === true,
      'GET /api/events/:eventId/registration-status'
    );

    // Verify My Registrations
    const myRegsRes = await request(baseUrl, '/registrations/my', 'GET', undefined, candidateToken);
    assert(
      myRegsRes.status === 200 && myRegsRes.body.data.upcoming.length >= 1,
      'GET /api/registrations/my (Upcoming list)'
    );

    // Cancel Registration
    const cancelRes = await request(
      baseUrl,
      `/events/${eventId}/register`,
      'DELETE',
      undefined,
      candidateToken
    );
    assert(cancelRes.status === 200, 'DELETE /api/events/:eventId/register (Cancellation)');

    // Re-check My Registrations (should appear under cancelled)
    const myRegsAfterCancel = await request(
      baseUrl,
      '/registrations/my',
      'GET',
      undefined,
      candidateToken
    );
    assert(
      myRegsAfterCancel.status === 200 &&
        myRegsAfterCancel.body.data.cancelled.some((r: any) => r.event._id === eventId),
      'Registration moved to Cancelled list'
    );

    // 5. Organizer & Admin Endpoints
    console.log('\n--- 5. Organizer & Admin APIs ---');
    // Organizer Dashboard
    const orgDashRes = await request(baseUrl, '/organizer/dashboard', 'GET', undefined, orgToken);
    assert(orgDashRes.status === 200, 'GET /api/organizer/dashboard');
    assert(
      orgDashRes.body.data.stats.totalEvents >= 1 &&
        orgDashRes.body.data.stats.totalRegistrations >= 1,
      'Dashboard stats calculated accurately'
    );

    // Organizer Events List
    const orgEventsRes = await request(baseUrl, '/organizer/events', 'GET', undefined, orgToken);
    assert(orgEventsRes.status === 200, 'GET /api/organizer/events');

    // Create Event as Organizer
    const newEventRes = await request(
      baseUrl,
      '/events',
      'POST',
      {
        title: 'Robotics Championship 2026',
        description: 'Annual inter-collegiate robotics design and battle competition.',
        category: 'Technology',
        date: '2026-12-10',
        startTime: '10:00',
        endTime: '18:00',
        venue: 'Engineering Arena',
        location: 'North Campus',
        capacity: 120
      },
      orgToken
    );
    assert(newEventRes.status === 201, 'POST /api/events (Organizer Creates Event)');
    const createdEventId = newEventRes.body.data.event._id;

    // View Event Attendees
    const attendeesRes = await request(
      baseUrl,
      `/organizer/events/${eventId}/registrations`,
      'GET',
      undefined,
      orgToken
    );
    assert(attendeesRes.status === 200, 'GET /api/organizer/events/:eventId/registrations');

    // 6. Security & Role Guards
    console.log('\n--- 6. Security & Role Access Controls ---');
    // Standard User attempting Organizer Dashboard -> 403 Forbidden
    const forbiddenRes = await request(
      baseUrl,
      '/organizer/dashboard',
      'GET',
      undefined,
      userToken
    );
    assert(
      forbiddenRes.status === 403,
      'USER role accessing Organizer dashboard is denied (403 Forbidden)'
    );

    // Unauthenticated request -> 401 Unauthorized
    const unauthRes = await request(baseUrl, '/organizer/dashboard');
    assert(unauthRes.status === 401, 'Unauthenticated request is denied (401 Unauthorized)');

    // Admin Dashboard
    const adminDashRes = await request(baseUrl, '/admin/dashboard', 'GET', undefined, adminToken);
    assert(adminDashRes.status === 200, 'GET /api/admin/dashboard');

    console.log(`\n=======================================================`);
    console.log(`🎉 ALL ${passedTests} BACKEND TESTS PASSED SUCCESSFULLY!`);
    console.log(`=======================================================\n`);
  } catch (err) {
    console.error('Test execution error:', err);
    process.exitCode = 1;
  } finally {
    if (server) {
      server.close();
    }
    await disconnectDB();
  }
};

runBackendTests();
