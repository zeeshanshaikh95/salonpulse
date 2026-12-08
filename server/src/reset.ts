import 'dotenv/config';
import { getDb } from './db';
import { SCHEMA_SQL } from './schema';

const db = await getDb();
await db.exec(SCHEMA_SQL);
await db.exec('DROP TABLE IF EXISTS payments, backups, audit_logs, workspaces, users, salons CASCADE');
console.log(`Database reset (${db.kind}).`);
await db.close();
