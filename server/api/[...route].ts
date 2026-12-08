import { getRequestListener } from '@hono/node-server';
import app from '../src/app';

// Vercel Node serverless entrypoint. All /api/* requests are handled by Hono.
export default getRequestListener(app.fetch);
