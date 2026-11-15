require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const { maskMongoUri, validateEnv } = require('../config/validateEnv');
const { connectDB, closeDB } = require('../config/db');

const checkAtlas = async () => {
  console.log('\n=============================================================');
  console.log('🌐 MONGODB ATLAS / LOCAL DATABASE VERIFICATION UTILITY');
  console.log('=============================================================\n');

  validateEnv();

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('❌ MONGODB_URI is not defined in server/.env file.');
    console.log('👉 Please set MONGODB_URI in server/.env');
    process.exit(1);
  }

  const maskedUri = maskMongoUri(uri);
  const isAtlas = uri.startsWith('mongodb+srv://') || uri.includes('.mongodb.net');

  console.log(`📡 Target URI: ${maskedUri}`);
  console.log(`☁️  Deployment Type: ${isAtlas ? 'MongoDB Atlas Cloud' : 'Local MongoDB (127.0.0.1:27017)'}`);
  console.log('⏳ Connecting to database...\n');

  const startTime = Date.now();

  try {
    const conn = await connectDB();

    const latency = Date.now() - startTime;

    console.log('\n✅ CONNECTION SUCCESSFUL!');
    console.log(`-------------------------------------------------------------`);
    console.log(` • Cluster / Host:   ${conn.connection.host}`);
    console.log(` • Database Name:    ${conn.connection.name}`);
    console.log(` • Port:             ${conn.connection.port || 27017}`);
    console.log(` • Connection State: Connected (ReadyState: ${conn.connection.readyState})`);
    console.log(` • Cluster Latency:  ${latency} ms`);
    console.log(`-------------------------------------------------------------\n`);

    // List collections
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
      console.log('\n🎉 Persistent Local MongoDB database is 100% operational!\n');
    }
    await closeDB();
    process.exit(0);
  } catch (error) {
    console.error(`\n❌ Failed to connect to MongoDB at: ${maskedUri}`);
    console.error(`💥 Error Message: ${error.message}\n`);

    if (isAtlas) {
      console.log('🔧 TROUBLESHOOTING GUIDE FOR MONGODB ATLAS:');
      console.log(' 1. IP Whitelist: Go to MongoDB Atlas -> Network Access -> Add IP Address -> Choose "Allow Access from Anywhere" (0.0.0.0/0) for development.');
      console.log(' 2. User Credentials: Check Database Access in Atlas. Verify that username and password match. Remove any < > brackets in your .env string.');
      console.log(' 3. Special Characters: If your password contains special characters (e.g. @, :, #, ?), URL-encode them (e.g., @ becomes %40).');
    } else {
      console.log('🔧 LOCAL MONGODB RESOLUTION:');
      console.log(' 1. Start Local MongoDB: Run `npm run db` in your terminal to start the persistent local MongoDB engine.');
      console.log(' 2. Or Start Backend Directly: Run `npm run dev` in server directory — it will automatically start MongoDB for you!');
      console.log(' 3. Or Connect to Atlas: Set MONGODB_URI in server/.env with your cloud cluster URL.\n');
    }

    process.exit(1);
  }
};

checkAtlas();

