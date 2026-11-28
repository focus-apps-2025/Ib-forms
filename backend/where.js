import { MongoClient } from 'mongodb';
import 'dotenv/config';

const client = await MongoClient.connect(process.env.MONGO_URI);
const admin = client.db().admin();
const { databases } = await admin.listDatabases();

for (const { name } of databases) {
    if (['admin', 'local', 'config'].includes(name)) continue;
    const db = client.db(name);
    const cols = await db.listCollections().toArray();
    for (const c of cols) {
        const n = await db.collection(c.name).countDocuments({ seedBatch: 'seed-2026-11-20' });
        if (n > 0) console.log(`FOUND ${n} seeded docs → db="${name}" collection="${c.name}"`);
    }
}
await client.close();