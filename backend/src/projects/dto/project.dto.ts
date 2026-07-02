import {
  IsArray,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateProjectDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  articleTitle?: string;

  @IsOptional()
  @IsString()
  articleText?: string;

  @IsOptional()
  @IsArray()
  images?: string[];

  @IsOptional()
  @IsObject()
  coverData?: Record<string, unknown>;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(6)
  currentStep?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(7)
  currentStage?: number;

  @IsOptional()
  @IsInt()
  wordCount?: number;

  @IsOptional()
  @IsNumber()
  sizeKb?: number;
}

export class UpdateProjectDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  articleTitle?: string;

  @IsOptional()
  @IsString()
  articleText?: string;

  @IsOptional()
  @IsArray()
  images?: string[];

  @IsOptional()
  @IsObject()
  coverData?: Record<string, unknown> | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(6)
  currentStep?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(7)
  currentStage?: number;

  @IsOptional()
  @IsInt()
  wordCount?: number;

  @IsOptional()
  @IsNumber()
  sizeKb?: number;
}
