import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { PrismaService } from '../../prisma/prisma.service';
import { MediaType } from '@prisma/client';
import { RedisCacheService } from '../../cache/redis-cache.service';
import { getCloudinaryClient } from './cloudinary.client';

@Injectable()
export class MediaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly cache: RedisCacheService,
    @InjectQueue('media-processing') private readonly mediaQueue: Queue,
  ) {
    getCloudinaryClient();
  }

  async upload(
    userId: string,
    locationId: string,
    file: Express.Multer.File,
  ) {
    const type = file.mimetype.startsWith('video/') ? MediaType.VIDEO : MediaType.IMAGE;
    const publicId = `${this.configService.get<string>('CLOUDINARY_FOLDER', 'travel-memory-map')}/${userId}/${locationId}/${Date.now()}`;
    const cloudinary = getCloudinaryClient();

    const uploadResult = await new Promise<any>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: undefined,
          public_id: publicId,
          resource_type: type === MediaType.VIDEO ? 'video' : 'image',
          overwrite: false,
          use_filename: false,
          unique_filename: false,
          filename_override: file.originalname,
        },
        (error, result) => {
          if (error || !result) {
            reject(error || new Error('Cloudinary upload failed'));
            return;
          }
          resolve(result);
        },
      );
      stream.end(file.buffer);
    });

    const media = await this.prisma.media.create({
      data: {
        userId,
        locationId,
        type,
        url: uploadResult.secure_url,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        metadata: {
          cloudinaryPublicId: uploadResult.public_id,
          assetId: uploadResult.asset_id,
          version: uploadResult.version,
          format: uploadResult.format,
          width: uploadResult.width,
          height: uploadResult.height,
          bytes: uploadResult.bytes,
          duration: uploadResult.duration,
          resourceType: uploadResult.resource_type,
        },
      },
    });

    await this.mediaQueue.add('process', {
      mediaId: media.id,
      publicId: uploadResult.public_id,
      type,
      mimeType: file.mimetype,
    });

    await this.cache.invalidateUserTravelData(userId);
    return media;
  }

  async findById(id: string) {
    const media = await this.prisma.media.findUnique({ where: { id } });
    if (!media) throw new NotFoundException('Media not found');
    return media;
  }

  async findByLocation(locationId: string) {
    return this.prisma.media.findMany({
      where: { locationId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async delete(id: string, userId: string) {
    const media = await this.prisma.media.findFirst({ where: { id, userId } });
    if (!media) throw new NotFoundException('Media not found');

    const cloudinary = getCloudinaryClient();
    const cloudinaryPublicId = typeof media.metadata === 'object' && media.metadata && 'cloudinaryPublicId' in media.metadata
      ? String((media.metadata as Record<string, unknown>).cloudinaryPublicId)
      : undefined;

    if (cloudinaryPublicId) {
      await cloudinary.uploader.destroy(cloudinaryPublicId, {
        resource_type: media.type === MediaType.VIDEO ? 'video' : 'image',
      });
    }

    await this.prisma.media.delete({ where: { id } });
    await this.cache.invalidateUserTravelData(userId);
    return { message: 'Media deleted successfully' };
  }
}
