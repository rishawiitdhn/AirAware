import { handler } from '../handlers/ingestScheduled.js';

const result = await handler();
console.log('Scheduled ingestion test result:', result);
