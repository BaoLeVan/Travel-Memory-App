import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { StatisticsService } from './statistics.service';

@ApiTags('Statistics')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Get travel overview statistics' })
  overview(@Req() req: any) {
    return this.statisticsService.overview(req.user.userId);
  }

  @Get('countries')
  @ApiOperation({ summary: 'Get location counts by country' })
  countries(@Req() req: any) {
    return this.statisticsService.countries(req.user.userId);
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get location counts by category' })
  categories(@Req() req: any) {
    return this.statisticsService.categories(req.user.userId);
  }

  @Get('monthly')
  @ApiOperation({ summary: 'Get monthly visit counts' })
  monthly(@Req() req: any) {
    return this.statisticsService.monthly(req.user.userId);
  }

  @Get('heatmap')
  @ApiOperation({ summary: 'Get coordinates for map heatmap' })
  heatmap(@Req() req: any) {
    return this.statisticsService.heatmap(req.user.userId);
  }
}
