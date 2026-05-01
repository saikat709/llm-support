import { Ollama } from 'ollama';
import dotenv from 'dotenv';
dotenv.config();

const ollama = new Ollama({ host: process.env.OLLAMA_HOST || 'http://localhost:11434' });

async function checkOllama() {
  try {
    console.log('Checking Ollama connection...');
    const tags = await ollama.list();
    console.log('Available models:', tags.models.map(m => m.name));
    
    const targetModel = 'deepseek-r1:1.5b';
    const exists = tags.models.some(m => m.name === targetModel || m.name.startsWith(targetModel));
    
    if (exists) {
      console.log(`Model ${targetModel} found.`);
    } else {
      console.log(`Model ${targetModel} NOT found!`);
    }
  } catch (error) {
    console.error('Failed to connect to Ollama:', error);
  }
}

checkOllama();
