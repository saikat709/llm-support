import { setupWorker } from '../lib/worker';

console.log('Starting BullMQ worker...');
setupWorker();
console.log('Worker is running and waiting for jobs.');
