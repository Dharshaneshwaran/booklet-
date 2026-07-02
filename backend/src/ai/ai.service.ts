import { HttpException, Injectable, Logger } from '@nestjs/common';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface OpenRouterResponse {
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string; code?: number };
}

/**
 * Thin wrapper around OpenRouter's OpenAI-compatible chat completions API.
 * Tries the primary model first, then walks through OPENROUTER_FALLBACK_MODELS
 * on 404/400 so we degrade gracefully if a specific slug is retired.
 */
@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  private get apiKey(): string {
    return process.env.OPENROUTER_API_KEY ?? '';
  }

  private get url(): string {
    return process.env.OPENROUTER_URL ?? 'https://openrouter.ai/api/v1/chat/completions';
  }

  private get models(): string[] {
    const primary = process.env.OPENROUTER_MODEL ?? 'deepseek/deepseek-chat';
    const fallback = (process.env.OPENROUTER_FALLBACK_MODELS ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return [primary, ...fallback];
  }

  isConfigured(): boolean {
    return this.apiKey.length > 0;
  }

  async chat(
    messages: ChatMessage[],
    opts: { temperature?: number; maxTokens?: number; jsonMode?: boolean } = {},
  ): Promise<{ content: string; model: string }> {
    if (!this.isConfigured()) {
      throw new HttpException('OpenRouter API key not configured', 500);
    }

    const errors: string[] = [];
    for (const model of this.models) {
      // Some models/providers reject the `response_format` parameter with a
      // 400. Try with JSON mode first (if requested), then retry once without.
      const jsonModeVariants = opts.jsonMode ? [true, false] : [false];
      for (const useJson of jsonModeVariants) {
        try {
          const res = await fetch(this.url, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${this.apiKey}`,
              'Content-Type': 'application/json',
              'HTTP-Referer': process.env.FRONTEND_ORIGIN ?? 'http://localhost:3000',
              'X-Title': 'SNS AI Article Studio',
            },
            body: JSON.stringify({
              model,
              messages,
              temperature: opts.temperature ?? 0.3,
              max_tokens: opts.maxTokens ?? 4096,
              ...(useJson ? { response_format: { type: 'json_object' } } : {}),
            }),
          });

          if (!res.ok) {
            const bodyText = await res.text();
            this.logger.warn(
              `OpenRouter ${model} (json=${useJson}) -> HTTP ${res.status}: ${bodyText.slice(0, 160)}`,
            );
            errors.push(`${model}: HTTP ${res.status}`);
            // On a 400 with JSON mode on, fall through to the no-json retry.
            if (res.status === 400 && useJson) continue;
            // Other retryable statuses -> try next model.
            if ([400, 402, 404, 429, 500, 502, 503].includes(res.status)) break;
            throw new HttpException(`OpenRouter error (${res.status}): ${bodyText}`, 502);
          }

          const data = (await res.json()) as OpenRouterResponse;
          const content = data.choices?.[0]?.message?.content;
          if (!content) {
            errors.push(`${model}: empty response`);
            break;
          }
          return { content, model };
        } catch (err) {
          if (err instanceof HttpException) throw err;
          const msg = err instanceof Error ? err.message : String(err);
          this.logger.warn(`OpenRouter ${model} threw: ${msg}`);
          errors.push(`${model}: ${msg}`);
        }
      }
    }
    throw new HttpException(`All AI models failed. Tried: ${errors.join(' | ')}`, 502);
  }
}
