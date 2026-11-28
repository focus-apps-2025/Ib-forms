// seed.js  (ESM version)
import { MongoClient, ObjectId } from 'mongodb';
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';

// ---- config ----
const MONGO_URI = 'mongodb+srv://littleflowerschool:Focus123engineering@cluster0.gmxndg9.mongodb.net/ibfocusforms?retryWrites=true&w=majority';
const DB_NAME = 'ibfocusforms';
const COLLECTION = 'responses';

const FORM_ID = 'fb2843f6-f642-41ae-b93e-f5985358f676';
const TENANT_ID = '6af43198d177b523258e9957';
const USER_ID = '6af43198d177b523258e9956';

const N = 1500;
const SEED_BATCH = 'seed-2026-11-20';

const START = new Date('2025-01-01T00:00:00Z').getTime();
const END = new Date('2026-11-20T00:00:00Z').getTime();

const randDate = () => new Date(START + Math.random() * (END - START));
const clone = (o) => JSON.parse(JSON.stringify(o));

// ---- load template ----
const raw = JSON.parse(readFileSync(new URL('./response_template.json', import.meta.url), 'utf8'));

const template = clone(raw);
delete template._id;
delete template.createdAt;
delete template.updatedAt;
if (template.submissionMetadata) {
    delete template.submissionMetadata.submittedAt;
    if (template.submissionMetadata.capturedLocation)
        delete template.submissionMetadata.capturedLocation.capturedAt;
}

function unwrap(v) {
    if (Array.isArray(v)) return v.map(unwrap);
    if (v && typeof v === 'object') {
        if (v.$oid) return new ObjectId(v.$oid);
        if (v.$date) return new Date(v.$date);
        const out = {};
        for (const k of Object.keys(v)) out[k] = unwrap(v[k]);
        return out;
    }
    return v;
}
const baseTemplate = unwrap(template);

// ---- seed ----
const client = await MongoClient.connect(MONGO_URI);
const coll = client.db(DB_NAME).collection(COLLECTION);

const tenantObjId = new ObjectId(TENANT_ID);
const userObjId = new ObjectId(USER_ID);

const docs = [];
for (let i = 0; i < N; i++) {
    const d = clone(baseTemplate);
    const t = randDate();

    d._id = new ObjectId();
    d.id = crypto.randomUUID();

    d.questionId = FORM_ID;
    d.tenantId = tenantObjId;
    d.userId = userObjId;      // remove if your schema has no user field

    d.createdAt = t;
    d.updatedAt = t;
    if (d.submissionMetadata) {
        d.submissionMetadata.submittedAt = t;
        d.submissionMetadata.ipAddress = `127.0.0.${Math.floor(Math.random() * 255)}`;
        if (d.submissionMetadata.capturedLocation)
            d.submissionMetadata.capturedLocation.capturedAt = t;
    }

    d.seedBatch = SEED_BATCH;
    docs.push(d);
}

let inserted = 0;
for (let i = 0; i < docs.length; i += 500) {
    const batch = docs.slice(i, i + 500);
    const res = await coll.insertMany(batch, { ordered: false });
    inserted += res.insertedCount;
    console.log(`inserted ${inserted}/${N}`);
}

await client.close();
console.log('done');