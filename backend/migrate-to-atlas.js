const mongoose = require('mongoose');
require('dotenv').config();

// Local MongoDB connection
const LOCAL_URI = 'mongodb://localhost:27017/evince-events';

// Atlas MongoDB connection (from .env)
const ATLAS_URI = process.env.MONGODB_URI;

async function migrateData() {
  try {
    console.log('Starting migration...\n');

    // Connect to local MongoDB
    console.log('Connecting to local MongoDB...');
    const localConn = await mongoose.createConnection(LOCAL_URI).asPromise();
    console.log('✓ Connected to local MongoDB\n');

    // Connect to Atlas MongoDB
    console.log('Connecting to MongoDB Atlas...');
    const atlasConn = await mongoose.createConnection(ATLAS_URI).asPromise();
    console.log('✓ Connected to MongoDB Atlas\n');

    // Get all collections from local database
    const collections = await localConn.db.listCollections().toArray();
    console.log(`Found ${collections.length} collections to migrate:\n`);

    let totalDocuments = 0;

    // Migrate each collection
    for (const collectionInfo of collections) {
      const collectionName = collectionInfo.name;
      console.log(`Migrating collection: ${collectionName}`);

      // Get documents from local collection
      const localCollection = localConn.db.collection(collectionName);
      const documents = await localCollection.find({}).toArray();

      if (documents.length === 0) {
        console.log(`  ⊘ No documents found in ${collectionName}\n`);
        continue;
      }

      // Insert documents into Atlas collection
      const atlasCollection = atlasConn.db.collection(collectionName);
      
      // Drop existing collection in Atlas (optional - comment out if you want to keep existing data)
      try {
        await atlasCollection.drop();
        console.log(`  ⊘ Dropped existing ${collectionName} in Atlas`);
      } catch (err) {
        // Collection doesn't exist, that's fine
      }

      await atlasCollection.insertMany(documents);
      console.log(`  ✓ Migrated ${documents.length} documents from ${collectionName}\n`);
      
      totalDocuments += documents.length;
    }

    console.log('═══════════════════════════════════════');
    console.log(`Migration completed successfully!`);
    console.log(`Total collections: ${collections.length}`);
    console.log(`Total documents: ${totalDocuments}`);
    console.log('═══════════════════════════════════════\n');

    // Close connections
    await localConn.close();
    await atlasConn.close();
    console.log('Connections closed.');

  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

// Run migration
migrateData();
