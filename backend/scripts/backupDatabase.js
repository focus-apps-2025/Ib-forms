import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://focushub360db:Priya%40123@focusforms.8im0otd.mongodb.net/focushub?retryWrites=true&w=majority';

async function backupDatabase() {
  try {
    console.log('Connecting to MongoDB Atlas database...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas successfully.');

    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupDir = path.join(__dirname, `../backups/backup_${timestamp}`);
    
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    console.log(`\nStarting backup for ${collections.length} collections into:\n${backupDir}\n`);

    const summary = {};

    for (const colInfo of collections) {
      const collectionName = colInfo.name;
      console.log(`Exporting collection: ${collectionName}...`);
      
      const documents = await db.collection(collectionName).find({}).toArray();
      const filePath = path.join(backupDir, `${collectionName}.json`);
      
      fs.writeFileSync(filePath, JSON.stringify(documents, null, 2), 'utf-8');
      console.log(`  ✓ Saved ${documents.length} documents -> ${collectionName}.json`);
      
      summary[collectionName] = documents.length;
    }

    const summaryPath = path.join(backupDir, '_backup_summary.json');
    fs.writeFileSync(summaryPath, JSON.stringify({
      timestamp: new Date().toISOString(),
      database: db.databaseName,
      totalCollections: collections.length,
      collections: summary
    }, null, 2), 'utf-8');

    console.log('\n================ BACKUP COMPLETED ================');
    console.log(`Database Name     : ${db.databaseName}`);
    console.log(`Total Collections : ${collections.length}`);
    console.log(`Backup Location   : ${backupDir}`);
    console.log('==================================================\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Backup failed:', error);
    process.exit(1);
  }
}

backupDatabase();
