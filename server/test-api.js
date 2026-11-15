require('dotenv').config();
const { app, server } = require('./server');

const BASE_URL = 'http://localhost:5000/api';

const mongoose = require('mongoose');

const waitForServer = async (retries = 30, delay = 600) => {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(`${BASE_URL}/health`);
      if (res.ok && mongoose.connection.readyState === 1) {
        console.log(`[Test] Server is healthy and MongoDB is fully connected (readyState: 1).`);
        return true;
      }
    } catch (e) {
      // Waiting for connection
    }
    await new Promise((r) => setTimeout(r, delay));
  }
  throw new Error('Server did not become ready within timeout.');
};

const runTests = async () => {
  console.log('\n======================================================');
  console.log('🧪 WAITING FOR SERVER TO COMPLETE DB CONNECTION...');
  console.log('======================================================\n');

  try {
    await waitForServer();

    console.log('\n======================================================');
    console.log('🧪 STARTING AUTOMATED END-TO-END REST API VERIFICATION');
    console.log('======================================================\n');

    let passed = 0;
    let failed = 0;

    const assert = (condition, name, details = '') => {
      if (condition) {
        console.log(` ✅ PASS: ${name}`);
        passed++;
      } else {
        console.error(` ❌ FAIL: ${name} -> ${details}`);
        failed++;
      }
    };

    // 1. Health check
    const healthRes = await fetch(`${BASE_URL}/health`);
    const healthData = await healthRes.json();
    assert(healthRes.status === 200 && healthData.status === 'healthy', 'GET /api/health');

    // 2. Candidate Login
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'candidate@jobmatch.ai', password: 'password123' }),
    });
    const loginData = await loginRes.json();
    assert(loginRes.status === 200 && !!loginData.token, 'POST /api/auth/login (Candidate)', loginData.message);
    const candidateToken = loginData.token;

    // 3. Admin Login
    const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@jobmatch.ai', password: 'adminpassword123' }),
    });
    const adminLoginData = await adminLoginRes.json();
    assert(adminLoginRes.status === 200 && adminLoginData.user.role === 'admin', 'POST /api/auth/login (Admin)', adminLoginData.message);
    const adminToken = adminLoginData.token;

    // 4. GET /api/auth/me
    const meRes = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${candidateToken}` },
    });
    const meData = await meRes.json();
    assert(meRes.status === 200 && meData.user.email === 'candidate@jobmatch.ai', 'GET /api/auth/me');

    // 5. PUT /api/users/profile
    const updateRes = await fetch(`${BASE_URL}/users/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${candidateToken}`,
      },
      body: JSON.stringify({
        location: 'Bengaluru, India',
        targetRole: 'Full Stack MERN Developer',
      }),
    });
    const updateData = await updateRes.json();
    assert(updateRes.status === 200 && updateData.success, 'PUT /api/users/profile');

    // 6. GET /api/jobs (Discovery & Filtering)
    const jobsRes = await fetch(`${BASE_URL}/jobs?search=React`, {
      headers: { Authorization: `Bearer ${candidateToken}` },
    });
    const jobsData = await jobsRes.json();
    assert(jobsRes.status === 200 && Array.isArray(jobsData.jobs) && jobsData.jobs.length > 0, `GET /api/jobs (Search React: ${jobsData.count} found)`);
    const sampleJob = jobsData.jobs[0];

    // 7. GET /api/jobs/:id (Details & Match Score)
    const jobDetailsRes = await fetch(`${BASE_URL}/jobs/${sampleJob._id}`, {
      headers: { Authorization: `Bearer ${candidateToken}` },
    });
    const jobDetailsData = await jobDetailsRes.json();
    assert(jobDetailsRes.status === 200 && !!jobDetailsData.job.matchAnalysis, 'GET /api/jobs/:id (With AI Match Breakdown)');

    // 8. GET /api/jobs/recommendations
    const recRes = await fetch(`${BASE_URL}/jobs/recommendations?minScore=40`, {
      headers: { Authorization: `Bearer ${candidateToken}` },
    });
    const recData = await recRes.json();
    assert(recRes.status === 200 && Array.isArray(recData.recommendations), `GET /api/jobs/recommendations (${recData.count} recommended)`);

    // 9. POST /api/jobs/save/:id & GET /api/jobs/saved
    const saveRes = await fetch(`${BASE_URL}/jobs/save/${sampleJob._id}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${candidateToken}` },
    });
    const saveData = await saveRes.json();
    assert(saveRes.status === 200 || saveRes.status === 201, 'POST /api/jobs/save/:id');

    const savedListRes = await fetch(`${BASE_URL}/jobs/saved`, {
      headers: { Authorization: `Bearer ${candidateToken}` },
    });
    const savedListData = await savedListRes.json();
    assert(savedListRes.status === 200 && savedListData.jobs.length > 0, 'GET /api/jobs/saved');

    // 10. GET /api/applications/stats
    const appStatsRes = await fetch(`${BASE_URL}/applications/stats`, {
      headers: { Authorization: `Bearer ${candidateToken}` },
    });
    const appStatsData = await appStatsRes.json();
    assert(appStatsRes.status === 200 && appStatsData.stats.total !== undefined, `GET /api/applications/stats (Total: ${appStatsData.stats.total})`);

    // 11. POST /api/career-advisor/generate
    const careerRes = await fetch(`${BASE_URL}/career-advisor/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${candidateToken}`,
      },
      body: JSON.stringify({
        targetRole: 'Full Stack MERN Developer',
        customQuestion: 'What skills do I need to learn to build microservices?',
      }),
    });
    const careerData = await careerRes.json();
    assert(careerRes.status === 200 && !!careerData.advice && careerData.advice.careerRoadmap.length > 0, 'POST /api/career-advisor/generate (4-Phase Roadmap)');

    // 12. Admin Dashboard & RBAC test
    const forbiddenRes = await fetch(`${BASE_URL}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${candidateToken}` },
    });
    assert(forbiddenRes.status === 403, 'RBAC Security: Candidate blocked from /api/admin/* (HTTP 403 Forbidden)');

    const adminDashRes = await fetch(`${BASE_URL}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const adminDashData = await adminDashRes.json();
    assert(adminDashRes.status === 200 && adminDashData.stats.totalJobs > 0, `GET /api/admin/dashboard (${adminDashData.stats.totalJobs} jobs, ${adminDashData.stats.totalUsers} users)`);

    // 13. Admin Analytics
    const adminAnalyticsRes = await fetch(`${BASE_URL}/admin/analytics`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const adminAnalyticsData = await adminAnalyticsRes.json();
    assert(adminAnalyticsRes.status === 200 && adminAnalyticsData.topSkills.length > 0, 'GET /api/admin/analytics (Skill Market Demand Aggregated)');

    // 14. Admin Collection Logs
    const adminLogsRes = await fetch(`${BASE_URL}/admin/collection-logs`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const adminLogsData = await adminLogsRes.json();
    assert(adminLogsRes.status === 200 && adminLogsData.logs.length > 0, 'GET /api/admin/collection-logs');

    // 15. Admin MongoDB Explorer Overview
    const adminDbRes = await fetch(`${BASE_URL}/admin/database`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const adminDbData = await adminDbRes.json();
    assert(
      adminDbRes.status === 200 && adminDbData.database.collections.length > 0,
      `GET /api/admin/database (${adminDbData.database.collections.length} collections, Engine: ${adminDbData.database.storageEngine})`
    );

    // 16. Admin MongoDB Collection Documents
    const adminDocsRes = await fetch(`${BASE_URL}/admin/database/jobs?limit=5`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const adminDocsData = await adminDocsRes.json();
    assert(
      adminDocsRes.status === 200 && adminDocsData.documents.length > 0,
      `GET /api/admin/database/jobs (${adminDocsData.total} total documents, 5 inspected)`
    );

    console.log('\n======================================================');
    console.log(`🏁 TEST EXECUTION COMPLETE: ${passed} PASSED, ${failed} FAILED`);
    console.log('======================================================\n');

    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Fatal error during test run:', err);
    process.exit(1);
  }
};

runTests();
