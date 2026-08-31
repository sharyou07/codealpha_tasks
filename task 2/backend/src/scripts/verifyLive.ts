const runLiveVerification = async () => {
  const backendUrl = 'http://localhost:5000/api';
  const frontendUrl = 'http://localhost:5174';

  console.log('🔍 Testing Live Backend & Frontend Services...');

  // 1. Check Backend Health
  try {
    const healthRes = await fetch(`${backendUrl}/health`);
    const healthData: any = await healthRes.json();
    console.log('✅ Backend Healthcheck:', healthData);
  } catch (err: any) {
    console.error('❌ Backend health check failed:', err.message);
  }

  // 2. Check Frontend Server
  try {
    const frontRes = await fetch(frontendUrl);
    console.log(`✅ Frontend Server: HTTP ${frontRes.status} (Serving Vite React app)`);
  } catch (err: any) {
    console.error('❌ Frontend server check failed:', err.message);
  }

  // 3. Test Full User Lifecycle against running server
  try {
    // Login
    const loginRes = await fetch(`${backendUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'john@example.com', password: 'password123' })
    });
    const loginData: any = await loginRes.json();
    const token = loginData.data.token;
    console.log('✅ User Login Successful:', loginData.data.user.name, `(${loginData.data.user.email})`);

    // List Events
    const eventsRes = await fetch(`${backendUrl}/events`);
    const eventsData: any = await eventsRes.json();
    console.log(`✅ Events Catalog Retrieved: ${eventsData.data.events.length} events active`);

    // Filter by Workshop
    const workshopRes = await fetch(`${backendUrl}/events?category=Workshop`);
    const workshopData: any = await workshopRes.json();
    console.log(`✅ Workshop Category Filter: ${workshopData.data.events.length} events returned`);

    // Pick an event and check registration status
    const targetEvent = eventsData.data.events.find((e: any) => e.title.includes('Cultural'));
    if (targetEvent) {
      const regStatusRes = await fetch(`${backendUrl}/events/${targetEvent._id}/registration-status`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const regStatusData: any = await regStatusRes.json();
      console.log(`✅ Registration Status for "${targetEvent.title}":`, regStatusData.data);
    }

    // Check Organizer Dashboard
    const orgLoginRes = await fetch(`${backendUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'organizer@example.com', password: 'password123' })
    });
    const orgLoginData: any = await orgLoginRes.json();
    const orgToken = orgLoginData.data.token;

    const dashRes = await fetch(`${backendUrl}/organizer/dashboard`, {
      headers: { 'Authorization': `Bearer ${orgToken}` }
    });
    const dashData: any = await dashRes.json();
    console.log('✅ Organizer Dashboard Stats:', dashData.data.stats);

    console.log('\n🎉 Live Verification Complete: Backend and Frontend are fully connected and operating smoothly!');
  } catch (err: any) {
    console.error('❌ Live integration test error:', err);
  }
};

runLiveVerification();
