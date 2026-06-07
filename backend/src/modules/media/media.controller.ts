import {
  Controller, Post, Get, Delete,
  Param, UseGuards, Req, UseInterceptors, UploadedFile, Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { MediaService } from './media.service';

@ApiTags('Media')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload a media file (image/video)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 100 * 1024 * 1024 }, // 100MB max
      fileFilter: (req, file, cb) => {
        const allowed = /^(image|video)\//;
        if (allowed.test(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new Error('Only image and video files are allowed'), false);
        }
      },
    }),
  )
  async upload(
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File,
    @Query('locationId') locationId: string,
  ) {
    return this.mediaService.upload(req.user.userId, locationId, file);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get media by ID' })
  async findOne(@Param('id') id: string) {
    return this.mediaService.findById(id);
  }

  @Get('location/:locationId')
  @ApiOperation({ summary: 'Get all media for a location' })
  async findByLocation(@Param('locationId') locationId: string) {
    return this.mediaService.findByLocation(locationId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a media file' })
  async delete(@Req() req: any, @Param('id') id: string) {
    return this.mediaService.delete(id, req.user.userId);
  }
}
