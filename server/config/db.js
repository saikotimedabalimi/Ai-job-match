const mongoose = require('mongoose');
const dns = require('dns');
const { maskMongoUri } = require('./validateEnv');

let mongodInstance = null;
let mongodChildProcess = null;

/**
 * Launch native MongoDB 7 engine with persistent storage in server/data/db
 */
const spawnNativeMongod = async () => {
  const { MongoBinary } = require('mongodb-memory-server-core');
  const { spawn } = require('child_process');
  const path = require('path');
  const fs = require('fs');

  const dbDir = path.join(__dirname, '..', 'data', 'db');
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const lockFile = path.join(dbDir, 'mongod.lock');
  if (fs.existsSync(lockFile)) {
    try {
      const stats = fs.statSync(lockFile);
      if (stats.size === 0) fs.unlinkSync(lockFile);
    } catch (_) {}
  }

  const mongodPath = await MongoBinary.getPath();
  return new Promise((resolve, reject) => {
    console.log(`[DB] Launching native MongoDB engine (${mongodPath})...`);
    mongodChildProcess = spawn(mongodPath, [
      '--dbpath', dbDir,
      '--port', '27017',
      '--bind_ip', '127.0.0.1'
    ], { stdio: ['ignore', 'pipe', 'pipe'] });

    let started = false;
    mongodChildProcess.stdout.on('data', (chunk) => {
      const text = chunk.toString();
      if (!started && (text.includes('Waiting for connections') || text.includes('"msg":"Waiting for connections"'))) {
        started = true;
        console.log('[DB] ✅ Native MongoDB engine active on 127.0.0.1:27017 (Persistent in server/data/db)');
        resolve();
      }
    });

    mongodChildProcess.stderr.on('data', (chunk) => {
      const text = chunk.toString();
      if (text.includes('Address already in use') || text.includes('EADDRINUSE')) {
        if (!started) {
          started = true;
          resolve();
        }
      }
    });

    mongodChildProcess.on('error', (err) => {
      if (!started) reject(err);
    });

    setTimeout(() => {
      if (!started) {
        started = true;
        resolve();
      }
    }, 4500);
  });
};

/**
 * Connect to MongoDB Atlas or Local MongoDB with fallback
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/jobmatch_ai';
  const isAtlas = uri.startsWith('mongodb+srv://') || uri.includes('.mongodb.net');

  // Mongoose Connection Configuration tailored for MongoDB Atlas & cloud container environments
  const mongooseOptions = {
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000,
    family: 4, // Prefer IPv4 on cloud hosts (prevents IPv6 handshake stalls)
    maxPoolSize: 20,
    minPoolSize: 2,
    retryWrites: true,
    w: 'majority',
  };

  try {
    const maskedUri = maskMongoUri(uri);
    console.log(`[DB] Attempting connection to ${isAtlas ? 'MongoDB Atlas Cloud' : 'MongoDB'}: ${maskedUri}`);

    let conn;
    try {
      conn = await mongoose.connect(uri, mongooseOptions);
    } catch (primaryErr) {
      // Windows/ISP DNS routers often block UDP SRV lookups required by mongodb+srv://
      if (isAtlas && /querySrv|ENOTFOUND|ECONNREFUSED|ETIMEOUT/i.test(primaryErr.message)) {
        console.warn(`[DB] SRV DNS lookup issue (${primaryErr.message}). Retrying via public DNS (8.8.8.8, 1.1.1.1)...`);
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        conn = await mongoose.connect(uri, mongooseOptions);
      } else {
        throw primaryErr;
      }
    }

    console.log(`[DB] MongoDB Connected: ${conn.connection.host}`);
    console.log(`[DB] Active Database: ${conn.connection.name}`);
    if (isAtlas) {
      console.log(`[DB] ✅ MongoDB Atlas Cloud Cluster verified and ready.`);
    }

    mongoose.connection.on('error', (err) => {
      console.error(`[DB Runtime Error]: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[DB Event]: MongoDB connection disconnected.');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('[DB Event]: MongoDB reconnected successfully.');
    });

    return conn;
  } catch (err) {
    console.warn(`[DB] Direct connection to ${maskMongoUri(uri)} failed: ${err.message}`);
    if (err.reason && err.reason.servers) {
      for (const [host, desc] of err.reason.servers.entries()) {
        if (desc && desc.error) {
          console.warn(`[DB Shard Error] ${host}: ${desc.error.message}`);
        }
      }
    }

    if (process.env.ALLOW_IN_MEMORY_FALLBACK === 'false') {
      throw new Error(`Database connection failed and fallback disabled: ${err.message}`);
    }

    // If local MongoDB connection failed, attempt to boot native mongod process
    if (!isAtlas) {
      try {
        console.log('[DB] Attempting to start persistent local MongoDB daemon on port 27017...');
        await spawnNativeMongod();
        const conn = await mongoose.connect('mongodb://127.0.0.1:27017/jobmatch_ai', {
          serverSelectionTimeoutMS: 5000,
        });
        console.log(`[DB] ✅ Connected to local MongoDB successfully (${conn.connection.name}).`);
        return conn;
      } catch (nativeErr) {
        console.warn(`[DB] Native mongod launch attempt failed: ${nativeErr.message}`);
      }
    }

    // In-Memory fallback for environments without port access
    console.log('[DB] Initializing in-memory fallback MongoDB instance...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongodInstance = await MongoMemoryServer.create({
        instance: {
          dbName: 'jobmatch_ai',
        },
      });

      const memoryUri = mongodInstance.getUri();
      console.log(`[DB] In-Memory MongoDB Server running at: ${memoryUri}`);

      const conn = await mongoose.connect(memoryUri, {
        serverSelectionTimeoutMS: 5000,
      });

      console.log(`[DB] ✅ Connected to fallback MongoDB successfully (${conn.connection.name}).`);
      return conn;
    } catch (fallbackErr) {
      console.error('[DB] Fatal: Could not connect to primary, native, or in-memory MongoDB instance:', fallbackErr.message);
      throw new Error(`Database connection failed: ${err.message}. Fallback also failed: ${fallbackErr.message}`);
    }
  }
};

const closeDB = async () => {
  try {
    await mongoose.connection.close();
    if (mongodChildProcess) {
      mongodChildProcess.kill('SIGINT');
      mongodChildProcess = null;
    }
    if (mongodInstance) {
      await mongodInstance.stop();
      mongodInstance = null;
    }
    console.log('[DB] MongoDB connection closed.');
  } catch (error) {
    console.error('[DB] Error closing MongoDB connection:', error);
  }
};

module.exports = { connectDB, closeDB };
