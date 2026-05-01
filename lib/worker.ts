import { Worker } from 'bullmq';
import { redis, pubClient } from './redis';
import { CHAT_QUEUE_NAME, ChatJobData } from './queue';
import { streamOllama, streamDeepSeek } from './ai';
import prisma from './prisma';

export const setupWorker = () => {
  const worker = new Worker<ChatJobData>(
    CHAT_QUEUE_NAME,
    async (job) => {
      const { chatId, message, model, modelName, serverAddress, isParticipant } = job.data;
      const channel = `chat-stream:${chatId}`;

      try {
        console.log(`Worker starting for chatId: ${chatId}, model: ${model}`);
        let fullResponse = '';
        const streamer = model === 'ollama'
          ? streamOllama(message, serverAddress, modelName)
          : streamDeepSeek(message, modelName);

        console.log('Worker starting stream iteration...');
        for await (const chunk of streamer) {
          fullResponse += chunk;
          // Publish chunk to Redis Pub/Sub
          await pubClient.publish(channel, JSON.stringify({ type: 'chunk', content: chunk }));
        }
        console.log('Worker finished stream iteration. Full response length:', fullResponse.length);

        // Save assistant reply to the correct table based on account type
        console.log('Worker saving message to DB...');
        if (isParticipant) {
          await prisma.chatMsg.create({
            data: {
              content: fullResponse,
              role: 'assistant',
              conversationId: chatId,
            },
          });
        } else {
          await prisma.message.create({
            data: {
              content: fullResponse,
              role: 'assistant',
              model: model,
              chatId: chatId,
            },
          });
        }
        console.log('Worker saved message to DB.');

        // Notify completion
        await pubClient.publish(channel, JSON.stringify({ type: 'done' }));
        console.log('Worker published done message.');
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        console.error('Worker error details:', error);
        if (error instanceof Error) {
          console.error('Error stack:', error.stack);
        }
        await pubClient.publish(channel, JSON.stringify({ 
          type: 'error', 
          content: `Worker Error: ${errorMessage}` 
        }));
      }
    },
    { connection: redis }
  );

  worker.on('completed', (job) => {
    console.log(`Job ${job.id} completed`);
  });

  worker.on('failed', (job, err) => {
    console.error(`Job ${job?.id} failed with error ${err.message}`);
  });

  return worker;
};
