import {
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class GenerateLayoutDto {
  @IsString()
  articleTitle!: string;

  @IsString()
  articleText!: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  imageCount?: number;

  @IsOptional()
  @IsArray()
  imageHints?: string[];

  @IsOptional()
  @IsString()
  projectId?: string;
}

export class InsightsDto {
  @IsString()
  articleText!: string;
}

export class GrammarDto {
  @IsString()
  articleText!: string;
}

export class ChatMessageDto {
  @IsIn(['user', 'assistant', 'system'])
  role!: 'user' | 'assistant' | 'system';

  @IsString()
  content!: string;
}

export class ChatDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChatMessageDto)
  messages!: ChatMessageDto[];

  @IsOptional()
  @IsString()
  articleText?: string;
}
