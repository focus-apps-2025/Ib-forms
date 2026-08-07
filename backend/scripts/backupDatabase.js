import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { S3Client, ListObjectsV2Command, GetObjectCommand } from '@aws-sdk/client-s3';
import { Readable } from 'stream';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://focushub360db:Priya%40123@focusforms.8im0otd.mongodb.net/focushub?retryWrites=true&w=majority';
const AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID;
const AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY;
const AWS_S3_REGION = process.env.AWS_S3_REGION || 'ap-south-1';
const AWS_S3_BUCKET = process.env.AWS_S3_BUCKET || 'ib-project';

async function streamToBuffer(stream) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    stream.on('data', (chunk) => chunks.push(chunk));
    stream.on('error', reject);
    stream.on('end', () => resolve(Buffer.concat(chunks)));
  });
}

async function backupDatabaseAndS3() {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupBaseDir = path.join(__dirname, `../backups/backup_${timestamp}`);
    const dbBackupDir = path.join(backupBaseDir, 'db');
    const s3BackupDir = path.join(backupBaseDir, 's3_images');
    
    fs.mkdirSync(dbBackupDir, { recursive: true });
    fs.mkdirSync(s3BackupDir, { recursive: true });

    // ----------------------------------------------------
    // 1. BACKUP MONGODB ATLAS DATABASE
    // ----------------------------------------------------
    console.log('Connecting to MongoDB Atlas database...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas successfully.');

    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    console.log(`\nExporting ${collections.length} database collections to:\n${dbBackupDir}\n`);

    const dbSummary = {};

    for (const colInfo of collections) {
      const collectionName = colInfo.name;
      const documents = await db.collection(collectionName).find({}).toArray();
      const filePath = path.join(dbBackupDir, `${collectionName}.json`);
      
      fs.writeFileSync(filePath, JSON.stringify(documents, null, 2), 'utf-8');
      console.log(`  ✓ Saved ${documents.length} documents -> ${collectionName}.json`);
      
      dbSummary[collectionName] = documents.length;
    }

    await mongoose.disconnect();
    console.log('✅ MongoDB backup finished.');

    // ----------------------------------------------------
    // 2. BACKUP S3 IMAGES & ATTACHMENTS
    // ----------------------------------------------------
    let s3FileCount = 0;
    if (AWS_ACCESS_KEY_ID && AWS_SECRET_ACCESS_KEY && AWS_S3_BUCKET) {
      console.log(`\nConnecting to AWS S3 Bucket '${AWS_S3_BUCKET}' (${AWS_S3_REGION})...`);
      const s3 = new S3Client({
        region: AWS_S3_REGION,
        credentials: {
          accessKeyId: AWS_ACCESS_KEY_ID,
          secretAccessKey: AWS_SECRET_ACCESS_KEY,
        },
      });

      const listCommand = new ListObjectsV2Command({ Bucket: AWS_S3_BUCKET });
      const listResponse = await s3.send(listCommand);

      if (listResponse.Contents && listResponse.Contents.length > 0) {
        console.log(`Found ${listResponse.Contents.length} objects in S3 bucket '${AWS_S3_BUCKET}'`);
        
        for (const item of listResponse.Contents) {
          if (!item.Key || item.Key.endsWith('/')) continue;
          
          try {
            const getObjCommand = new GetObjectCommand({ Bucket: AWS_S3_BUCKET, Key: item.Key });
            const objResponse = await s3.send(getObjCommand);
            const fileBuffer = await streamToBuffer(objResponse.Body);

            const localFilePath = path.join(s3BackupDir, item.Key);
            const localFileDir = path.dirname(localFilePath);
            if (!fs.existsSync(localFileDir)) {
              fs.mkdirSync(localFileDir, { recursive: true });
            }

            fs.writeFileSync(localFilePath, fileBuffer);
            s3FileCount++;
            console.log(`  ✓ S3 File backed up: ${item.Key} (${(item.Size / 1024).toFixed(1)} KB)`);
          } catch (err) {
            console.error(`  ✗ Error backing up S3 file '${item.Key}':`, err.message);
          }
        }
      } else {
        console.log(`No objects found in S3 bucket '${AWS_S3_BUCKET}'.`);
      }
    } else {
      console.log('ℹ️ S3 credentials or bucket name missing in .env, skipping S3 image backup.');
    }

    // ----------------------------------------------------
    // 3. WRITE BACKUP SUMMARY
    // ----------------------------------------------------
    const summaryPath = path.join(backupBaseDir, '_backup_summary.json');
    fs.writeFileSync(summaryPath, JSON.stringify({
      timestamp: new Date().toISOString(),
      database: 'focushub',
      totalCollections: collections.length,
      collections: dbSummary,
      s3Bucket: AWS_S3_BUCKET,
      s3FilesBackedUp: s3FileCount
    }, null, 2), 'utf-8');

    console.log('\n================ FULL BACKUP COMPLETED ================');
    console.log(`Database Collections : ${collections.length}`);
    console.log(`S3 Images & Files    : ${s3FileCount}`);
    console.log(`Backup Directory     : ${backupBaseDir}`);
    console.log('=======================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Backup failed:', error);
    process.exit(1);
  }
}

backupDatabaseAndS3();
