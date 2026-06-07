import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SuggestCaptionDto {
  @ApiProperty({ example: 'uuid-location-1' })
  @IsString()
  locationId: string;

  @ApiProperty({ example: 'A sunset view over rice paddies with mountains in the background' })
  @IsString()
  imageDescription: string;
}
