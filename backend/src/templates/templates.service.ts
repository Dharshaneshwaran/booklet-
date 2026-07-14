import {
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTemplateDto, UpdateTemplateDto } from './dto/template.dto';

const SEED_TEMPLATES: Array<{
  title: string;
  description: string;
  body: string;
  sortOrder: number;
}> = [
  {
    title: 'Academic Research Abstract',
    description: 'Perfect for science reports',
    sortOrder: 10,
    body: `Abstract
This paper proposes a novel framework for assessing the impact of quantum computing paradigms on distributed consensus mechanisms. We explore how quantum supremacy could compromise current cryptography, and propose a lattice-based alternative that remains computationally hard for both classical and quantum adversaries. Experimental results demonstrate a 40% reduction in key size compared to traditional post-quantum schemes.

Keywords: Quantum Cryptography, Lattice-Based, Consensus, Distributed Systems`,
  },
  {
    title: 'Journalist Tech Review',
    description: 'Editorial layout, clean columns',
    sortOrder: 20,
    body: `The Rise of Autonomous AI Agents in Creative Writing

By Sarah Jenkins

In the heart of Silicon Valley, a new wave of software is redefining what it means to write. No longer limited to simple templates, modern AI agents are synthesizing research papers, generating editorial pitches, and adjusting vocabulary for target audiences. While critics argue this threatens human creativity, early adopters in journalism report a 3x speedup in compiling complex background reviews. Here, we take an in-depth look at how local newsrooms are embracing the change.`,
  },
  {
    title: 'Clean Technology Overview',
    description: 'Modern corporate template',
    sortOrder: 30,
    body: `Sustainable Energy Grid Management using Edge AI

Introduction
As renewable energy sources like wind and solar become dominant, electrical grids face unprecedented volatility. This document presents a deep dive into edge computing nodes running localized neural networks to predict load fluctuations in real-time. By distributing load balancing algorithms directly to smart substations, municipal operators can prevent blackouts while maximizing renewable capture coefficients.

Analysis & Case Studies
Our field tests across three metropolitan grids indicate that decentralized edge control loops respond 12x faster than centralized SCADA systems during surge events.`,
  },
];

@Injectable()
export class TemplatesService implements OnModuleInit {
  private readonly logger = new Logger(TemplatesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    // Seed the default templates if the table is empty. This makes the first
    // run experience feel populated without hardcoding anything in the UI.
    try {
      const count = await this.prisma.template.count();
      if (count === 0) {
        await this.prisma.template.createMany({ data: SEED_TEMPLATES });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.warn(
        `Skipping template seed because the database is unavailable: ${msg.split('\n')[0]}`,
      );
    }
  }

  list() {
    return this.prisma.template.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async findOne(id: string) {
    const tpl = await this.prisma.template.findUnique({ where: { id } });
    if (!tpl) throw new NotFoundException(`Template ${id} not found`);
    return tpl;
  }

  create(dto: CreateTemplateDto) {
    return this.prisma.template.create({
      data: {
        title: dto.title,
        description: dto.description ?? '',
        body: dto.body ?? '',
        sortOrder: dto.sortOrder ?? 0,
      },
    });
  }

  async update(id: string, dto: UpdateTemplateDto) {
    await this.findOne(id);
    return this.prisma.template.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.body !== undefined && { body: dto.body }),
        ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.template.delete({ where: { id } });
    return { id, deleted: true };
  }
}
