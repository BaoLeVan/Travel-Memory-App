import { Job } from 'bull';
import { PrismaService } from '../../prisma/prisma.service';
import { MediaType } from '@prisma/client';
export declare class MediaProcessor {
    private readonly prisma;
    constructor(prisma: PrismaService);
    handleMediaProcessing(job: Job<{
        mediaId: string;
        publicId: string;
        type: MediaType;
        mimeType: string;
    }>): Promise<void>;
    private processImage;
}
