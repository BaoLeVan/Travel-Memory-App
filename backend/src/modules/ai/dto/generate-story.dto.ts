import { IsArray, IsOptional, IsString, ArrayMinSize } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GenerateStoryDto {
  @ApiProperty({ example: ['uuid-1', 'uuid-2'], description: 'Location IDs to include in story' })
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  locationIds: string[];

  @ApiPropertyOptional({ example: 'Write about my Vietnam adventure focusing on food' })
  @IsOptional()
  @IsString()
  prompt?: string;
}
