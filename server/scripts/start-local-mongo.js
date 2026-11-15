const { MongoBinary } = require('mongodb-memory-server-core');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

/**
 * Standalone Persistent MongoDB 7.0 Runner
 * Binds to 127.0.0.1:27017 with persistent WiredTiger disk storage in server/data/db
 */
const startLocalMongo = async () => {
  console.log('\n=============================================================');
  console.log('🍃 JOBMATCH AI — NATIVE LOCAL MONGODB DATABASE SERVER');
  console.log('=============================================================\n');

  const dbDir = path.join(__dirname, '..', 'data', 'db');
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
    console.log(`📁 Created database storage directory at: ${dbDir}`);
  }

  // Remove any stale lock file if left over from a previous hard crash
  const lockFile = path.join(dbDir, 'mongod.lock');
  if (fs.existsSync(lockFile)) {
    try {
      const stats = fs.statSync(lockFile);
      if (stats.size === 0) {
        fs.unlinkSync(lockFile);
      }
    } catch (_) {}
  }

  try {
    const mongodPath = await MongoBinary.getPath();
    console.log(`⚡ MongoDB Binary:    ${mongodPath}`);
    console.log(`📍 Connection URI:    mongodb://127.0.0.1:27017/jobmatch_ai`);
    console.log(`💾 Data Directory:    ${dbDir}`);
    console.log(`⚡ Port:               27017`);
    console.log('⏳ Starting MongoDB daemon...\n');

    const mongod = spawn(mongodPath, [
      '--dbpath', dbDir,
      '--port', '27017',
      '--bind_ip', '127.0.0.1'
    ], { stdio: ['ignore', 'pipe', 'pipe'] });

    let isReady = false;

    mongod.stdout.on('data', (chunk) => {
      const text = chunk.toString();
      if (!isReady && (text.includes('Waiting for connections') || text.includes('"msg":"Waiting for connections"'))) {
        isReady = true;
        console.log('=============================================================');
        console.log('✅ MongoDB is running and actively accepting connections!');
        console.log('=============================================================');
        console.log('💡 You can now run in a separate terminal:');
        console.log('   - npm.cmd run check:atlas   (Verify connection & collections)');
        console.log('   - npm.cmd run seed          (Populate demo accounts & 31 jobs)');
        console.log('   - npm.cmd run dev           (Start Express REST API server)');
        console.log('\n👉 Press Ctrl+C to shut down MongoDB cleanly.\n');
      }
    });

    mongod.stderr.on('data', (chunk) => {
      const text = chunk.toString();
      if (text.includes('Address already in use') || text.includes('EADDRINUSE')) {
        console.log('⚡ A MongoDB service is already active on port 27017.');
        console.log('✅ Connection is already accessible at: mongodb://127.0.0.1:27017/jobmatch_ai');
        process.exit(0);
      } else {
        console.error('[MongoDB Warning]:', text.trim());
      }
    });

    mongod.on('exit', (code, signal) => {
      console.log(`\n[MongoDB] Process terminated (code: ${code}, signal: ${signal}).`);
      process.exit(code || 0);
    });

    const shutdown = () => {
      console.log('\n[MongoDB] Shutting down cleanly...');
      mongod.kill('SIGINT');
      setTimeout(() => {
        try { mongod.kill('SIGTERM'); } catch (_) {}
        process.exit(0);
      }, 3000);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);

  } catch (err) {
    console.error('❌ Failed to launch MongoDB:', err.message);
    process.exit(1);
  }
};

startLocalMongo();
