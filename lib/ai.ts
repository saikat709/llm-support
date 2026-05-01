import { Ollama } from 'ollama';
import OpenAI from 'openai';
import { buildOllamaBaseUrlCandidates } from './llmHost';

const deepseek = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY || 'dummy-key',
  baseURL: 'https://api.deepseek.com',
});

export async function* streamOllama(prompt: string, host?: string, modelName = 'deepseek-r1:1.5b') {
  const candidates = buildOllamaBaseUrlCandidates(host || process.env.OLLAMA_HOST);
  let lastError: unknown = null;

  for (const candidate of candidates) {
    try {
      const ollama = new Ollama({ host: candidate });
      const response = await ollama.chat({
        model: modelName,
        messages: [{
          role: 'user',
          content: prompt
        }],
        stream: true,
      });

      for await (const part of response) {
        yield part.message.content;
      }

      return;
    } catch (error) {
      lastError = error;
    }
  }

  if (lastError instanceof Error) {
    throw lastError;
  }

  throw new Error('Unable to reach Ollama host');
}

export async function* streamDeepSeek(prompt: string, modelName = 'deepseek-chat') {
  const response = await deepseek.chat.completions.create({
    model: modelName,
    messages: [{ role: 'user', content: prompt }],
    stream: true,
  });

  for await (const chunk of response) {
    yield chunk.choices[0]?.delta?.content || '';
  }
}
