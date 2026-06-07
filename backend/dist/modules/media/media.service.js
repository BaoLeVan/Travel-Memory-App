"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MediaService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const bull_1 = require("@nestjs/bull");
const prisma_service_1 = require("../../prisma/prisma.service");
const client_1 = require("@prisma/client");
const redis_cache_service_1 = require("../../cache/redis-cache.service");
const cloudinary_client_1 = require("./cloudinary.client");
let MediaService = class MediaService {
    constructor(prisma, configService, cache, mediaQueue) {
        this.prisma = prisma;
        this.configService = configService;
        this.cache = cache;
        this.mediaQueue = mediaQueue;
        (0, cloudinary_client_1.getCloudinaryClient)();
    }
    async upload(userId, locationId, file) {
        const type = file.mimetype.startsWith('video/') ? client_1.MediaType.VIDEO : client_1.MediaType.IMAGE;
        const publicId = `${this.configService.get('CLOUDINARY_FOLDER', 'travel-memory-map')}/${userId}/${locationId}/${Date.now()}`;
        const cloudinary = (0, cloudinary_client_1.getCloudinaryClient)();
        const uploadResult = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream({
                folder: undefined,
                public_id: publicId,
                resource_type: type === client_1.MediaType.VIDEO ? 'video' : 'image',
                overwrite: false,
                use_filename: false,
                unique_filename: false,
                filename_override: file.originalname,
            }, (error, result) => {
                if (error || !result) {
                    reject(error || new Error('Cloudinary upload failed'));
                    return;
                }
                resolve(result);
            });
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
    async findById(id) {
        const media = await this.prisma.media.findUnique({ where: { id } });
        if (!media)
            throw new common_1.NotFoundException('Media not found');
        return media;
    }
    async findByLocation(locationId) {
        return this.prisma.media.findMany({
            where: { locationId },
            orderBy: { createdAt: 'desc' },
        });
    }
    async delete(id, userId) {
        const media = await this.prisma.media.findFirst({ where: { id, userId } });
        if (!media)
            throw new common_1.NotFoundException('Media not found');
        const cloudinary = (0, cloudinary_client_1.getCloudinaryClient)();
        const cloudinaryPublicId = typeof media.metadata === 'object' && media.metadata && 'cloudinaryPublicId' in media.metadata
            ? String(media.metadata.cloudinaryPublicId)
            : undefined;
        if (cloudinaryPublicId) {
            await cloudinary.uploader.destroy(cloudinaryPublicId, {
                resource_type: media.type === client_1.MediaType.VIDEO ? 'video' : 'image',
            });
        }
        await this.prisma.media.delete({ where: { id } });
        await this.cache.invalidateUserTravelData(userId);
        return { message: 'Media deleted successfully' };
    }
};
exports.MediaService = MediaService;
exports.MediaService = MediaService = __decorate([
    (0, common_1.Injectable)(),
    __param(3, (0, bull_1.InjectQueue)('media-processing')),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService,
        redis_cache_service_1.RedisCacheService, Object])
], MediaService);
//# sourceMappingURL=media.service.js.map