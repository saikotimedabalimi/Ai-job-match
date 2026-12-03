require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const dns = require('dns');
const { maskMongoUri, validateEnv } = require('../config/validateEnv');

const checkAtlas = async () => {
  console.log('\n=============================================================');
  console.log('🌐 MONGODB ATLAS / DATABASE VERIFICATION UTILITY');
  console.log('=============================================================\n');

  validateEnv();

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('❌ MONGODB_URI is not defined in server/.env file.');
    process.exit(1);
  }

  const maskedUri = maskMongoUri(uri);
  const isAtlas = uri.startsWith('mongodb+srv://') || uri.includes('.mongodb.net');

  console.log(`📡 Target URI: ${maskedUri}`);
  console.log(`☁️  Deployment Type: ${isAtlas ? 'MongoDB Atlas Cloud' : 'Local MongoDB (127.0.0.1:27017)'}`);
  console.log('⏳ Connecting directly to target cluster (no fallback)...\n');

  const startTime = Date.now();
  const options = {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 10000,
  };

  try {
    let conn;
    try {
      conn = await mongoose.connect(uri, options);
    } catch (firstErr) {
      if (isAtlas && /querySrv|ENOTFOUND|ECONNREFUSED|ETIMEOUT/i.test(firstErr.message)) {
        console.warn(`⚠️  System DNS failed SRV lookup (${firstErr.message}). Retrying with 8.8.8.8 / 1.1.1.1...`);
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        conn = await mongoose.connect(uri, options);
      } else {
        throw firstErr;
      }
    }

    const latency = Date.now() - startTime;

    console.log('\n✅ CONNECTION SUCCESSFUL!');
    console.log('-------------------------------------------------------------');
    console.log(` • Cluster / Host:   ${conn.connection.host}`);
    console.log(` • Database Name:    ${conn.connection.name}`);
    console.log(` • Port:             ${conn.connection.port || 27017}`);
    console.log(` • Connection State: Connected (ReadyState: ${conn.connection.readyState})`);
    console.log(` • Cluster Latency:  ${latency} ms`);
    console.log('-------------------------------------------------------------\n');

    const collections = await conn.connection.db.listCollections().toArray();
    console.log(`📂 Collections found in database (${collections.length}):`);
    if (collections.length === 0) {
      console.log('   (Database is currently empty. Run "npm run seed" to populate demo records)');
    } else {
      for (const col of collections) {
        const count = await conn.connection.db.collection(col.name).countDocuments();
        console.log(`   - ${col.name}: ${count} documents`);
      }
    }

    if (isAtlas) {
      console.log('\n🎉 MongoDB Atlas Cloud integration is 100% operational!\n');
    } else {
      console.log('\n🎉 Local MongoDB database is 100% operational!\n');
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`\n❌ Failed to connect to ${isAtlas ? 'MongoDB Atlas' : 'MongoDB'} at: ${maskedUri}`);
    console.error(`💥 Error Message: ${error.message}\n`);

    if (isAtlas) {
      console.log('🔧 TROUBLESHOOTING GUIDE FOR MONGODB ATLAS:');
      console.log(' 1. IP Whitelist: Go to MongoDB Atlas -> Network Access -> Add IP Address -> Choose "Allow Access from Anywhere" (0.0.0.0/0).');
      console.log(' 2. User Credentials: Check Database Access in Atlas. Verify username and password match.');
      console.log(' 3. Database Name: Ensure your URI ends with /jobmatch_ai?retryWrites=true&w=majority');
    }

    process.exit(1);
  }
};

checkAtlas();
