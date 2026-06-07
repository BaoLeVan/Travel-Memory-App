import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { PrismaService } from '../../prisma/prisma.service';
import { MediaType } from '@prisma/client';
import { getCloudinaryClient } from './cloudinary.client';

@Processor('media-processing')
export class MediaProcessor {
  constructor(private readonly prisma: PrismaService) {
    getCloudinaryClient();
  }

  @Process('process')
  async handleMediaProcessing(job: Job<{
    mediaId: string;
    publicId: string;
    type: MediaType;
    mimeType: string;
  }>) {
    const { mediaId, publicId, type } = job.data;

    try {
      if (type === MediaType.IMAGE) {
        await this.processImage(mediaId, publicId);
      }
    } catch (error) {
      console.error(`Failed to process media ${mediaId}:`, error);
      throw error;
    }
  }

  private async processImage(mediaId: string, publicId: string) {
    const cloudinary = getCloudinaryClient();
    const details = await cloudinary.api.resource(publicId, {
      resource_type: 'image',
      colors: false,
      faces: false,
      image_metadata: true,
      media_metadata: true,
      phash: false,
    });

    const thumbnailUrl = cloudinary.url(publicId, {
      secure: true,
      transformation: [
        { width: 300, height: 300, crop: 'fill' },
        { fetch_format: 'webp', quality: 'auto' },
      ],
    });

    await this.prisma.media.update({
      where: { id: mediaId },
      data: {
        thumbnailUrl,
        metadata: {
          cloudinaryPublicId: details.public_id,
          assetId: details.asset_id,
          version: details.version,
          format: details.format,
          width: details.width,
          height: details.height,
          bytes: details.bytes,
          resourceType: details.resource_type,
          createdAt: details.created_at,
          secureUrl: details.secure_url,
          imageMetadata: details.image_metadata,
          mediaMetadata: details.media_metadata,
        },
      },
    });
  }
}
