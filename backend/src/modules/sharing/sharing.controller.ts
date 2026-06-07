import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { CreateSharedMapDto } from './dto/create-shared-map.dto';
import { UpdateSharedMapDto } from './dto/update-shared-map.dto';
import { SharingService } from './sharing.service';

@ApiTags('Sharing')
@Controller('sharing')
export class SharingController {
  constructor(private readonly sharingService: SharingService) {}

  @Get()
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Get all shared maps created by current user' })
  findMine(@Req() req: any) {
    return this.sharingService.findMine(req.user.userId);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Create a public shared map' })
  create(@Req() req: any, @Body() dto: CreateSharedMapDto) {
    return this.sharingService.create(req.user.userId, dto);
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get a public shared map by slug' })
  findPublicBySlug(@Param('slug') slug: string) {
    return this.sharingService.findPublicBySlug(slug);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Update a shared map' })
  update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateSharedMapDto) {
    return this.sharingService.update(id, req.user.userId, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Delete a shared map' })
  delete(@Req() req: any, @Param('id') id: string) {
    return this.sharingService.delete(id, req.user.userId);
  }
}
