import 'dotenv/config';
import { getDb } from './db';
import { SCHEMA_SQL } from './schema';

const db = await getDb();
await db.exec(SCHEMA_SQL);
console.log(`Database ready (${db.kind}).`);
await db.close();
