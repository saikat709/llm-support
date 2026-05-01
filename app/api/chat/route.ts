import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { chatQueue } from '@/lib/queue';
import { pubClient, subClient } from '@/lib/redis';
import { authOptions } from '@/lib/auth';
import { readRuntimeSettings } from '@/lib/settings';

// Maximum request timeout (60 seconds)
const REQUEST_TIMEOUT = 60000;

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const isParticipant = session.user.role === 'participant';
  const sessionId = session.user.id;
  let userId: number | undefined;
  let participantId: string | undefined;
  let participantName: string;

  if (isParticipant) {
    participantId = sessionId;
    participantName = session.user.name ?? sessionId;
  } else {
    userId = parseInt(sessionId, 10);
    participantName = session.user.email ?? sessionId;
  }

  const { message, chatId } = await req.json();
  
  if (!message || typeof message !== 'string') {
    return NextResponse.json({ error: 'Invalid message' }, { status: 400 });
  }

  const runtime = await readRuntimeSettings();

  let activeChatId = chatId;
  let activeModel: 'ollama' | 'deepseek';
  let effectiveModelName: string;
  let effectiveServerAddress: string | undefined;

  if (runtime.llmMode === 'cloud') {
    activeModel = 'deepseek';
    effectiveModelName = runtime.cloudModel || 'deepseek-chat';
    effectiveServerAddress = undefined;
  } else {
    activeModel = 'ollama';
    const selectedServer = runtime.localServers.find((server) => String(server.id) === runtime.selectedServerId)
      || runtime.localServers[0];
    effectiveModelName = selectedServer?.model || 'deepseek-r1:1.5b';
    effectiveServerAddress = selectedServer?.address || process.env.OLLAMA_HOST || 'http://localhost:11434';
  }

  if (!activeChatId) {
    if (isParticipant) {
      const conv = await prisma.conversation.create({
        data: {
          participantId: participantId as string,
        },
      });
      activeChatId = conv.id;
    } else {
      const chat = await prisma.chat.create({
        data: {
          userId: userId as number,
          title: message.substring(0, 50),
        },
      });
      activeChatId = chat.id;
    }
  } else {
    // If chat exists and is a user chat, update title if it's still 'New Chat'
    if (!isParticipant) {
      const chat = await prisma.chat.findUnique({ where: { id: activeChatId } });
      if (chat && chat.title === "New Chat") {
        await prisma.chat.update({
          where: { id: activeChatId },
          data: { title: message.substring(0, 50) },
        });
      }
    }
  }

  // Save message based on account type
  if (isParticipant) {
    await prisma.chatMsg.create({
      data: {
        content: message,
        role: 'user',
        conversationId: activeChatId,
      },
    });
  } else {
    await prisma.message.create({
      data: {
        content: message,
        role: 'user',
        chatId: activeChatId,
        model: activeModel,
      },
    });
  }

  await pubClient.publish(
    'admin_messages',
    JSON.stringify({
      type: 'new_message',
      participantName: participantName,
      content: message,
      conversationId: activeChatId,
      timestamp: Date.now(),
    })
  ).catch((err) => {
    console.error('Failed to publish admin message:', err);
  });

  // Stream response from Redis Pub/Sub
  const stream = new ReadableStream({
    async start(controller) {
      const channel = `chat-stream:${activeChatId}`;
      let messageHandlerAttached = false;
      let timeoutHandle: NodeJS.Timeout | null = null;
      let isStreamClosed = false;

      const cleanupResources = () => {
        if (isStreamClosed) return;
        isStreamClosed = true;

        if (timeoutHandle) {
          clearTimeout(timeoutHandle);
        }

        if (messageHandlerAttached) {
          subClient.off('message', onMessage);
        }

        subClient.unsubscribe(channel).catch((err) => {
          console.error('Error unsubscribing:', err);
        });
      };

      const onMessage = (chan: string, msg: string) => {
        if (chan === channel) {
          try {
            const data = JSON.parse(msg);
            if (data.type === 'chunk') {
              // Reset timeout on each chunk received
              if (timeoutHandle) {
                clearTimeout(timeoutHandle);
              }
              controller.enqueue(new TextEncoder().encode(data.content));
              // Set new timeout for next chunk
              timeoutHandle = setTimeout(() => {
                console.warn(`No chunk received for ${REQUEST_TIMEOUT}ms on channel ${channel}`);
                cleanupResources();
                controller.close();
              }, REQUEST_TIMEOUT);
            } else if (data.type === 'done') {
              cleanupResources();
              controller.close();
            } else if (data.type === 'error') {
              console.error('Stream error from worker:', data.content);
              cleanupResources();
              controller.error(new Error(data.content));
            }
          } catch (e) {
            console.error('Error parsing Redis message:', e);
            cleanupResources();
            controller.error(e);
          }
        }
      };

      try {
        console.log(`Stream starting for channel: ${channel}`);
        await subClient.subscribe(channel);
        console.log(`Subscribed to channel: ${channel}`);
        subClient.on('message', onMessage);
        messageHandlerAttached = true;

        // Set timeout for first chunk
        timeoutHandle = setTimeout(() => {
          console.warn(`No first chunk received for ${REQUEST_TIMEOUT}ms on channel ${channel}`);
          cleanupResources();
          controller.close();
        }, REQUEST_TIMEOUT);

        // Add job to queue AFTER subscribing to ensure we don't miss chunks
        console.log(`Adding job to queue for chatId: ${activeChatId}, model: ${activeModel}`);
        await chatQueue.add('chat-job', {
          chatId: activeChatId,
          isParticipant,
          message,
          model: activeModel,
          modelName: effectiveModelName,
          serverAddress: effectiveServerAddress,
        }, {
          // Job options for better performance
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
          removeOnComplete: true,
          removeOnFail: false,
        });
      } catch (error) {
        console.error('Error setting up stream:', error);
        cleanupResources();
        controller.error(error);
      }

      // Cleanup on abort
      req.signal.addEventListener('abort', () => {
        console.log(`Request aborted for channel: ${channel}`);
        cleanupResources();
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Transfer-Encoding': 'chunked',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
    },
  });
}
