import { Controller, Get, Param, ParseIntPipe, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { TimelineService } from './timeline.service';

@ApiTags('Timeline')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('timeline')
export class TimelineController {
  constructor(private readonly timelineService: TimelineService) {}

  @Get()
  @ApiOperation({ summary: 'Get locations grouped by year' })
  findAll(@Req() req: any) {
    return this.timelineService.findAll(req.user.userId);
  }

  @Get('year/:year')
  @ApiOperation({ summary: 'Get timeline locations for one year' })
  findByYear(@Req() req: any, @Param('year', ParseIntPipe) year: number) {
    return this.timelineService.findByYear(req.user.userId, year);
  }
}
