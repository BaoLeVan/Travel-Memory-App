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
Object.defineProperty(exports, "__esModule", { value: true });
exports.MediaProcessor = void 0;
const bull_1 = require("@nestjs/bull");
const prisma_service_1 = require("../../prisma/prisma.service");
const client_1 = require("@prisma/client");
const cloudinary_client_1 = require("./cloudinary.client");
let MediaProcessor = class MediaProcessor {
    constructor(prisma) {
        this.prisma = prisma;
        (0, cloudinary_client_1.getCloudinaryClient)();
    }
    async handleMediaProcessing(job) {
        const { mediaId, publicId, type } = job.data;
        try {
            if (type === client_1.MediaType.IMAGE) {
                await this.processImage(mediaId, publicId);
            }
        }
        catch (error) {
            console.error(`Failed to process media ${mediaId}:`, error);
            throw error;
        }
    }
    async processImage(mediaId, publicId) {
        const cloudinary = (0, cloudinary_client_1.getCloudinaryClient)();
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
};
exports.MediaProcessor = MediaProcessor;
__decorate([
    (0, bull_1.Process)('process'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], MediaProcessor.prototype, "handleMediaProcessing", null);
exports.MediaProcessor = MediaProcessor = __decorate([
    (0, bull_1.Processor)('media-processing'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MediaProcessor);
//# sourceMappingURL=media.processor.js.map