import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto, UpdateProjectDto } from './dto/project.dto';

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async list() {
    return this.prisma.project.findMany({
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        name: true,
        articleTitle: true,
        currentStep: true,
        currentStage: true,
        wordCount: true,
        sizeKb: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findOne(id: string) {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project) {
      throw new NotFoundException(`Project ${id} not found`);
    }
    return project;
  }

  async create(dto: CreateProjectDto) {
    const data: Prisma.ProjectCreateInput = {
      name: dto.name,
      articleTitle: dto.articleTitle ?? '',
      articleText: dto.articleText ?? '',
      images: (dto.images ?? []) as Prisma.InputJsonValue,
      coverData: (dto.coverData ?? Prisma.JsonNull) as Prisma.InputJsonValue,
      currentStep: dto.currentStep ?? 1,
      currentStage: dto.currentStage ?? 1,
      wordCount: dto.wordCount ?? 0,
      sizeKb: dto.sizeKb ?? 0,
    };
    return this.prisma.project.create({ data });
  }

  async update(id: string, dto: UpdateProjectDto) {
    await this.findOne(id); // 404 if missing
    const data: Prisma.ProjectUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.articleTitle !== undefined) data.articleTitle = dto.articleTitle;
    if (dto.articleText !== undefined) data.articleText = dto.articleText;
    if (dto.images !== undefined)
      data.images = dto.images as Prisma.InputJsonValue;
    if (dto.coverData !== undefined) {
      data.coverData =
        dto.coverData === null
          ? Prisma.JsonNull
          : (dto.coverData as Prisma.InputJsonValue);
    }
    if (dto.currentStep !== undefined) data.currentStep = dto.currentStep;
    if (dto.currentStage !== undefined) data.currentStage = dto.currentStage;
    if (dto.wordCount !== undefined) data.wordCount = dto.wordCount;
    if (dto.sizeKb !== undefined) data.sizeKb = dto.sizeKb;
    return this.prisma.project.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.project.delete({ where: { id } });
    return { id, deleted: true };
  }
}
