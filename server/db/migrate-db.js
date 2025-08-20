import { MongoClient } from "mongodb";
import dotenv from "dotenv";
dotenv.config();

const migrateDatabase = async () => {
  const client = new MongoClient(process.env.MONGO_URL);
  
  try {
    await client.connect();
    console.log("Connected to MongoDB");

    const sourceDb = client.db("musicon");
    const targetDb = client.db("tuneflow");

    // Get all collections from source database
    const collections = await sourceDb.listCollections().toArray();
    
    for (const collection of collections) {
      const collectionName = collection.name;
      console.log(`Migrating collection: ${collectionName}`);
      
      // Get all documents from source collection
      const documents = await sourceDb.collection(collectionName).find({}).toArray();
      
      if (documents.length > 0) {
        // Insert documents into target collection
        await targetDb.collection(collectionName).insertMany(documents);
        console.log(`Migrated ${documents.length} documents from ${collectionName}`);
      }
    }

    console.log("Migration completed successfully!");
  } catch (error) {
    console.error("Migration failed:", error);
  } finally {
    await client.close();
    console.log("Disconnected from MongoDB");
  }
};

migrateDatabase(); 