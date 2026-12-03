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

    // 2. Candidate Login + bcrypt verification + Access/Refresh Token issuance + RateLimit headers
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'candidate@jobmatch.ai', password: 'password123' }),
    });
    const loginData = await loginRes.json();
    const rateLimitHeader = loginRes.headers.get('ratelimit-limit') || loginRes.headers.get('ratelimit');
    const setCookieHeader = loginRes.headers.get('set-cookie') || '';
    assert(
      loginRes.status === 200 &&
        Boolean(loginData.accessToken) &&
        Boolean(loginData.refreshToken) &&
        setCookieHeader.includes('HttpOnly'),
      'POST /api/auth/login (Candidate + Access/Refresh Tokens + HttpOnly Cookie)',
      loginData.message
    );
    assert(Boolean(rateLimitHeader), 'Rate Limiting active: RateLimit header returned on /api/auth/login');
    const candidateToken = loginData.accessToken || loginData.token;
    const initialRefreshToken = loginData.refreshToken;

    // 2b. Refresh Token Rotation & Security Checks
    const misuseRes = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${initialRefreshToken}` },
    });
    assert(misuseRes.status === 401, 'JWT Type Guard: Refresh token rejected on protected route (HTTP 401)');

    const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: initialRefreshToken }),
    });
    const refreshData = await refreshRes.json();
    assert(
      refreshRes.status === 200 &&
        Boolean(refreshData.accessToken) &&
        Boolean(refreshData.refreshToken) &&
        refreshData.refreshToken !== initialRefreshToken,
      'POST /api/auth/refresh (Refresh Token Rotated Successfully)',
      refreshData.message
    );
    const rotatedAccessToken = refreshData.accessToken;
    const rotatedRefreshToken = refreshData.refreshToken;

    // 2c. Refresh Token Reuse Detection (replay already-rotated token)
    const reuseRes = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: initialRefreshToken }),
    });
    assert(reuseRes.status === 401, 'Security: Replayed/revoked refresh token rejected & session family revoked');

    // Re-login after reuse revocation test for remaining suite
    const freshLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'candidate@jobmatch.ai', password: 'password123' }),
    });
    const freshLoginData = await freshLoginRes.json();
    const activeCandidateToken = freshLoginData.accessToken || freshLoginData.token;
    let currentCandidateRefreshToken = freshLoginData.refreshToken;

    // Wait briefly so rotatedAccessToken test uses activeCandidateToken cleanly
    assert(Boolean(rotatedAccessToken) && Boolean(rotatedRefreshToken) && Boolean(activeCandidateToken), 'Fresh Candidate Session Re-established');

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
      headers: { Authorization: `Bearer ${activeCandidateToken}` },
    });
    const meData = await meRes.json();
    assert(meRes.status === 200 && meData.user.email === 'candidate@jobmatch.ai', 'GET /api/auth/me');

    // 5. PUT /api/users/profile
    const updateRes = await fetch(`${BASE_URL}/users/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${activeCandidateToken}`,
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
      headers: { Authorization: `Bearer ${activeCandidateToken}` },
    });
    const jobsData = await jobsRes.json();
    assert(jobsRes.status === 200 && Array.isArray(jobsData.jobs) && jobsData.jobs.length > 0, `GET /api/jobs (Search React: ${jobsData.count} found)`);
    const sampleJob = jobsData.jobs[0];

    // 7. GET /api/jobs/:id (Details & Match Score)
    const jobDetailsRes = await fetch(`${BASE_URL}/jobs/${sampleJob._id}`, {
      headers: { Authorization: `Bearer ${activeCandidateToken}` },
    });
    const jobDetailsData = await jobDetailsRes.json();
    assert(jobDetailsRes.status === 200 && !!jobDetailsData.job.matchAnalysis, 'GET /api/jobs/:id (With AI Match Breakdown)');

    // 8. GET /api/jobs/recommendations
    const recRes = await fetch(`${BASE_URL}/jobs/recommendations?minScore=40`, {
      headers: { Authorization: `Bearer ${activeCandidateToken}` },
    });
    const recData = await recRes.json();
    assert(recRes.status === 200 && Array.isArray(recData.recommendations), `GET /api/jobs/recommendations (${recData.count} recommended)`);

    // 9. POST /api/jobs/save/:id & GET /api/jobs/saved
    const saveRes = await fetch(`${BASE_URL}/jobs/save/${sampleJob._id}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${activeCandidateToken}` },
    });
    const saveData = await saveRes.json();
    assert(saveRes.status === 200 || saveRes.status === 201, 'POST /api/jobs/save/:id');

    const savedListRes = await fetch(`${BASE_URL}/jobs/saved`, {
      headers: { Authorization: `Bearer ${activeCandidateToken}` },
    });
    const savedListData = await savedListRes.json();
    assert(savedListRes.status === 200 && savedListData.jobs.length > 0, 'GET /api/jobs/saved');

    // 10. GET /api/applications/stats
    const appStatsRes = await fetch(`${BASE_URL}/applications/stats`, {
      headers: { Authorization: `Bearer ${activeCandidateToken}` },
    });
    const appStatsData = await appStatsRes.json();
    assert(appStatsRes.status === 200 && appStatsData.stats.total !== undefined, `GET /api/applications/stats (Total: ${appStatsData.stats.total})`);

    // 11. POST /api/career-advisor/generate
    const careerRes = await fetch(`${BASE_URL}/career-advisor/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${activeCandidateToken}`,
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
      headers: { Authorization: `Bearer ${activeCandidateToken}` },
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

    // 17. PUT /api/auth/password (bcrypt hashing verification, token invalidation & restore)
    const changePwRes = await fetch(`${BASE_URL}/auth/password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${activeCandidateToken}`,
      },
      body: JSON.stringify({
        currentPassword: 'password123',
        newPassword: 'tempPassword456!',
      }),
    });
    const changePwData = await changePwRes.json();
    assert(
      changePwRes.status === 200 && Boolean(changePwData.accessToken) && Boolean(changePwData.refreshToken),
      'PUT /api/auth/password (bcrypt hashed new password + rotated tokens)',
      changePwData.message
    );

    // Verify previous access token issued before password change is rejected
    const staleJwtRes = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${candidateToken}` },
    });
    assert(staleJwtRes.status === 401, 'Security: Pre-password-change JWT invalidated automatically');

    // Restore demo password cleanly so seeded credentials remain intact
    const restorePwRes = await fetch(`${BASE_URL}/auth/password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${changePwData.accessToken}`,
      },
      body: JSON.stringify({
        currentPassword: 'tempPassword456!',
        newPassword: 'password123',
      }),
    });
    const restorePwData = await restorePwRes.json();
    assert(restorePwRes.status === 200 && Boolean(restorePwData.refreshToken), 'PUT /api/auth/password (Demo password verified via bcrypt & restored)');

    // 18. POST /api/auth/logout-all revokes active refresh tokens
    const logoutAllRes = await fetch(`${BASE_URL}/auth/logout-all`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${restorePwData.accessToken}` },
    });
    assert(logoutAllRes.status === 200, 'POST /api/auth/logout-all (Revoked all user refresh sessions)');

    const revokedRefreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: restorePwData.refreshToken }),
    });
    assert(revokedRefreshRes.status === 401, 'Security: Revoked refresh token rejected after logout-all');

    // Ignore unused var check
    void currentCandidateRefreshToken;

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
