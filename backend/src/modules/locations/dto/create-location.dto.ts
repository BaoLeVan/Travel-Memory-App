import {
  IsString, IsNumber, IsOptional, IsEnum,
  IsDateString, Min, Max, MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LocationCategory } from '@prisma/client';

export class CreateLocationDto {
  @ApiProperty({ example: 'Hội An Ancient Town' })
  @IsString()
  @MaxLength(200)
  title: string;

  @ApiPropertyOptional({ example: 'Beautiful ancient town with lanterns' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'Had amazing local food and walked along the river' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ example: 15.8801 })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number;

  @ApiProperty({ example: 108.338 })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number;

  @ApiPropertyOptional({ example: 'Vietnam' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ example: 'Hội An' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: '30 Trần Phú, Hội An' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ example: '2024-03-15T00:00:00.000Z' })
  @IsDateString()
  visitDate: string;

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  rating?: number;

  @ApiPropertyOptional({ enum: LocationCategory, example: 'ATTRACTION' })
  @IsOptional()
  @IsEnum(LocationCategory)
  category?: LocationCategory;
}
