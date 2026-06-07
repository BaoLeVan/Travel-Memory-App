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
exports.AiController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const passport_1 = require("@nestjs/passport");
const ai_service_1 = require("./ai.service");
const generate_story_dto_1 = require("./dto/generate-story.dto");
const suggest_caption_dto_1 = require("./dto/suggest-caption.dto");
let AiController = class AiController {
    constructor(aiService) {
        this.aiService = aiService;
    }
    async generateStory(req, dto) {
        return this.aiService.generateStory(req.user.userId, dto.locationIds, dto.prompt);
    }
    async suggestCaption(req, dto) {
        const caption = await this.aiService.suggestCaption(req.user.userId, dto.locationId, dto.imageDescription);
        return { caption };
    }
    async getStories(req) {
        return this.aiService.getStories(req.user.userId);
    }
    async getStory(req, id) {
        return this.aiService.getStory(id, req.user.userId);
    }
    async deleteStory(req, id) {
        return this.aiService.deleteStory(id, req.user.userId);
    }
};
exports.AiController = AiController;
__decorate([
    (0, common_1.Post)('generate-story'),
    (0, swagger_1.ApiOperation)({ summary: 'Generate a travel story from locations using AI' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, generate_story_dto_1.GenerateStoryDto]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "generateStory", null);
__decorate([
    (0, common_1.Post)('suggest-caption'),
    (0, swagger_1.ApiOperation)({ summary: 'Suggest a caption for a travel photo' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, suggest_caption_dto_1.SuggestCaptionDto]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "suggestCaption", null);
__decorate([
    (0, common_1.Get)('stories'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all AI-generated stories' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "getStories", null);
__decorate([
    (0, common_1.Get)('stories/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a specific AI story' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "getStory", null);
__decorate([
    (0, common_1.Delete)('stories/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete an AI story' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "deleteStory", null);
exports.AiController = AiController = __decorate([
    (0, swagger_1.ApiTags)('AI'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    (0, common_1.Controller)('ai'),
    __metadata("design:paramtypes", [ai_service_1.AiService])
], AiController);
//# sourceMappingURL=ai.controller.js.map