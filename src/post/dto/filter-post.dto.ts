import { IsOptional, IsString, IsEnum, IsArray, IsInt, IsDateString, IsIn,  } from 'class-validator';
import { Language } from '@prisma/client';
import { Transform } from 'class-transformer';

export class FilterPostDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  authorName?: string;

  @IsOptional()
  @IsArray()
  @IsEnum(Language, { each: true })
  @Transform(({ value }) => Array.isArray(value) ? value : [value])
  lang?: Language[];

  @IsOptional()
  @IsInt()
  @Transform(({ value }) => parseInt(value, 10))
  viewMin?: number;

  @IsOptional()
  @IsInt()
  @Transform(({ value }) => parseInt(value, 10))
  viewMax?: number;

  @IsOptional()
  @IsDateString()
  createdFrom?: string;

  @IsOptional()
  @IsDateString()
  createdTo?: string;

  @IsOptional()
  @IsIn(['createdAt', 'viewCount', 'likeCount', 'title']) // có thể mở rộng thêm
  sortBy?: string;

  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';

  @IsOptional()
  @IsInt()
  @Transform(({ value }) => parseInt(value, 10))
  offset?: number;

  @IsOptional()
  @IsInt()
  @Transform(({ value }) => parseInt(value, 10))
  limit?: number;
}
