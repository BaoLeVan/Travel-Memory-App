import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, Query, UseGuards, Req,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { LocationsService } from './locations.service';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { QueryLocationDto } from './dto/query-location.dto';

@ApiTags('Locations')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('locations')
export class LocationsController {
  constructor(private readonly locationsService: LocationsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new location' })
  async create(@Req() req: any, @Body() dto: CreateLocationDto) {
    return this.locationsService.create(req.user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all locations with filters' })
  async findAll(@Req() req: any, @Query() query: QueryLocationDto) {
    return this.locationsService.findAll(req.user.userId, query);
  }

  @Get('countries')
  @ApiOperation({ summary: 'Get list of visited countries' })
  async getCountries(@Req() req: any) {
    return this.locationsService.getVisitedCountries(req.user.userId);
  }

  @Get('nearby')
  @ApiOperation({ summary: 'Find locations near a point' })
  async findNearby(
    @Req() req: any,
    @Query('lat') lat: number,
    @Query('lng') lng: number,
    @Query('radius') radius?: number,
  ) {
    return this.locationsService.findNearby(req.user.userId, lat, lng, radius);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get location by ID' })
  async findOne(@Req() req: any, @Param('id') id: string) {
    return this.locationsService.findById(id, req.user.userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a location' })
  async update(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateLocationDto,
  ) {
    return this.locationsService.update(id, req.user.userId, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a location' })
  async delete(@Req() req: any, @Param('id') id: string) {
    return this.locationsService.delete(id, req.user.userId);
  }
}
