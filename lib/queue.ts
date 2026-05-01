import { Queue } from 'bullmq';
import { redis } from './redis';

export const CHAT_QUEUE_NAME = 'chat-processing';

// Queue configuration optimized for ~200 concurrent users
export const chatQueue = new Queue(CHAT_QUEUE_NAME, {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: {
      age: 3600, // Keep completed jobs for 1 hour
    },
    removeOnFail: false, // Keep failed jobs for debugging
  },
});

export interface ChatJobData {
  chatId: string;
  userId?: number;
  isParticipant?: boolean;
  message: string;
  model: 'ollama' | 'deepseek';
  modelName?: string;
  serverAddress?: string;
}
