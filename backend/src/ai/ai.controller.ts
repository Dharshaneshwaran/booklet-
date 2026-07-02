import { Body, Controller, Post } from '@nestjs/common';
import { LayoutService } from './layout.service';
import { PrismaService } from '../prisma/prisma.service';
import { TextAnalyticsService } from '../analytics/text-analytics.service';
import { AiService } from './ai.service';
import {
  ChatDto,
  GenerateLayoutDto,
  GrammarDto,
  InsightsDto,
} from './dto/layout.dto';
import { Prisma } from '@prisma/client';

@Controller('ai')
export class AiController {
  constructor(
    private readonly layouts: LayoutService,
    private readonly prisma: PrismaService,
    private readonly analytics: TextAnalyticsService,
    private readonly ai: AiService,
  ) {}

  @Post('layout')
  async generateLayout(@Body() dto: GenerateLayoutDto) {
    const layout = await this.layouts.generateLayout({
      articleTitle: dto.articleTitle,
      articleText: dto.articleText,
      imageCount: dto.imageCount ?? 0,
      imageHints: dto.imageHints,
    });
    if (dto.projectId) {
      await this.prisma.project.update({
        where: { id: dto.projectId },
        data: { layout: layout as unknown as Prisma.InputJsonValue },
      });
    }
    return layout;
  }

  @Post('insights')
  insights(@Body() dto: InsightsDto) {
    return this.analytics.fullInsights(dto.articleText ?? '');
  }

  @Post('grammar')
  grammar(@Body() dto: GrammarDto) {
    return { issues: this.analytics.scanGrammar(dto.articleText ?? '') };
  }

  @Post('chat')
  async chat(@Body() dto: ChatDto) {
    if (!this.ai.isConfigured()) {
      // Deterministic canned reply based on the last user message
      const last = dto.messages[dto.messages.length - 1]?.content ?? '';
      return { reply: heuristicReply(last, dto.articleText ?? ''), model: 'heuristic' };
    }
    try {
      const systemMessages = [
        {
          role: 'system' as const,
          content: `You are the SNS AI Co-Author, a concise research assistant helping the user refine their article. Reply in 2-3 short paragraphs, no markdown headings. When helpful, quote or reference the exact article text.`,
        },
      ];
      if (dto.articleText) {
        systemMessages.push({
          role: 'system' as const,
          content: `The user's current article:\n"""\n${dto.articleText.slice(0, 8000)}\n"""`,
        });
      }
      const { content, model } = await this.ai.chat(
        [...systemMessages, ...dto.messages],
        { temperature: 0.4, maxTokens: 800 },
      );
      return { reply: content, model };
    } catch (err) {
      const last = dto.messages[dto.messages.length - 1]?.content ?? '';
      return {
        reply: heuristicReply(last, dto.articleText ?? ''),
        model: 'heuristic-fallback',
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }
}

function heuristicReply(userMsg: string, article: string): string {
  const q = userMsg.toLowerCase();
  const words = article.split(/\s+/).filter(Boolean).length;
  if (!article) {
    return "Upload or paste an article first — I'll analyze it and answer questions about the content once I have text to work with.";
  }
  if (q.includes('summar')) {
    const first = article.split(/\n\s*\n/).find((p) => p.trim().length > 20) ?? '';
    return `Here's a quick summary of the ${words}-word article:\n\n${first.slice(0, 500)}${first.length > 500 ? '…' : ''}`;
  }
  if (q.includes('title') || q.includes('headline')) {
    const line = article.split(/\n/).find((l) => l.trim().length > 4 && l.trim().length < 80) ?? '';
    return `Working title candidate: "${line.replace(/^#+\s*/, '')}"`;
  }
  if (q.includes('citation') || q.includes('reference')) {
    return 'For citations, add DOI links or bracketed references like [1] at the end of the document. The Preview step will pick them up automatically.';
  }
  return `I noticed your article has ${words} words. Let me know what you want me to do — summarize, generate a title, extract key points, or draft a specific section.`;
}
