import { Controller, Post, Get, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { AiService } from './ai.service';
import { GenerateStoryDto } from './dto/generate-story.dto';
import { SuggestCaptionDto } from './dto/suggest-caption.dto';

@ApiTags('AI')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('generate-story')
  @ApiOperation({ summary: 'Generate a travel story from locations using AI' })
  async generateStory(@Req() req: any, @Body() dto: GenerateStoryDto) {
    return this.aiService.generateStory(req.user.userId, dto.locationIds, dto.prompt);
  }

  @Post('suggest-caption')
  @ApiOperation({ summary: 'Suggest a caption for a travel photo' })
  async suggestCaption(@Req() req: any, @Body() dto: SuggestCaptionDto) {
    const caption = await this.aiService.suggestCaption(
      req.user.userId,
      dto.locationId,
      dto.imageDescription,
    );
    return { caption };
  }

  @Get('stories')
  @ApiOperation({ summary: 'Get all AI-generated stories' })
  async getStories(@Req() req: any) {
    return this.aiService.getStories(req.user.userId);
  }

  @Get('stories/:id')
  @ApiOperation({ summary: 'Get a specific AI story' })
  async getStory(@Req() req: any, @Param('id') id: string) {
    return this.aiService.getStory(id, req.user.userId);
  }

  @Delete('stories/:id')
  @ApiOperation({ summary: 'Delete an AI story' })
  async deleteStory(@Req() req: any, @Param('id') id: string) {
    return this.aiService.deleteStory(id, req.user.userId);
  }
}
