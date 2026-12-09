import { GoogleGenAI, Type } from '@google/genai';

export interface StructuredAIRequest {
  systemInstruction: string;
  prompt: string;
  responseSchema?: Record<string, unknown>;
}

export interface AIProvider {
  readonly name: string;
  readonly model: string;
  isConfigured(): boolean;
  generateJSON<T>(req: StructuredAIRequest): Promise<T>;
  generateText(systemInstruction: string, prompt: string): Promise<string>;
}

class GeminiProvider implements AIProvider {
  public readonly name = 'gemini';
  public readonly model = 'gemini-4-hydrogen';
  private client: GoogleGenAI | null = null;

  public isConfigured(): boolean {
    const key = process.env.GEMINI_API_KEY?.trim();
    return Boolean(key && key !== 'MY_GEMINI_API_KEY' && key.length > 10);
  }

  private getClient(): GoogleGenAI {
    if (!this.isConfigured()) {
      throw new Error('GEMINI_API_KEY is not configured on the server.');
    }
    if (!this.client) {
      this.client = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
    return this.client;
  }

  public async generateJSON<T>(req: StructuredAIRequest): Promise<T> {
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: this.model,
      contents: req.prompt,
      config: {
        systemInstruction: req.systemInstruction,
        responseMimeType: 'application/json',
        ...(req.responseSchema ? { responseSchema: req.responseSchema } : {}),
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      throw new Error('Empty JSON response returned by AI model.');
    }
    try {
      return JSON.parse(rawText) as T;
    } catch {
      const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim();
      return JSON.parse(cleaned) as T;
    }
  }

  public async generateText(systemInstruction: string, prompt: string): Promise<string> {
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: this.model,
      contents: prompt,
      config: {
        systemInstruction,
      },
    });
    const text = (response.text ?? '').trim();
    if (!text) {
      throw new Error('Empty text response returned by AI model.');
    }
    return text;
  }
}

// Extensible provider factory: supports Gemini today and Groq or other providers later
export function createAIProvider(): AIProvider {
  const providerName = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
  if (providerName === 'gemini') {
    return new GeminiProvider();
  }
  return new GeminiProvider();
}

export { Type };
