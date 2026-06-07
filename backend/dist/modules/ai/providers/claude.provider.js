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
exports.ClaudeProvider = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const sdk_1 = require("@anthropic-ai/sdk");
let ClaudeProvider = class ClaudeProvider {
    constructor(configService) {
        this.configService = configService;
        this.client = new sdk_1.default({
            apiKey: this.configService.get('ANTHROPIC_API_KEY'),
        });
        this.model = this.configService.get('ANTHROPIC_MODEL', 'claude-sonnet-4-20250514');
    }
    async generateStory(context) {
        const locationsText = context.locations
            .map((loc) => `- ${loc.title} (${loc.city || ''}, ${loc.country || ''}) - Visited: ${loc.visitDate}${loc.notes ? ` | Notes: ${loc.notes}` : ''}${loc.rating ? ` | Rating: ${loc.rating}/5` : ''}`)
            .join('\n');
        const prompt = `You are a creative travel writer. Based on the following travel locations and notes, write an engaging travel story in markdown format.

${context.userPrompt ? `User's request: ${context.userPrompt}\n` : ''}
Locations visited:
${locationsText}

Write a vivid, personal travel narrative that captures the essence of these experiences. Include sensory details, emotions, and cultural observations. Format in markdown with a title and sections.`;
        const response = await this.client.messages.create({
            model: this.model,
            max_tokens: 2048,
            messages: [{ role: 'user', content: prompt }],
        });
        const textBlock = response.content.find((block) => block.type === 'text');
        return textBlock ? textBlock.text : '';
    }
    async suggestCaption(imageDescription, location) {
        const prompt = `Suggest a short, engaging social media caption for a travel photo.

Location: ${location.title}${location.city ? `, ${location.city}` : ''}${location.country ? `, ${location.country}` : ''}
Category: ${location.category || 'General'}
Image description: ${imageDescription}

Provide 3 caption suggestions, each on a new line. Keep them concise (under 150 characters) and include relevant emojis.`;
        const response = await this.client.messages.create({
            model: this.model,
            max_tokens: 512,
            messages: [{ role: 'user', content: prompt }],
        });
        const textBlock = response.content.find((block) => block.type === 'text');
        return textBlock ? textBlock.text : '';
    }
};
exports.ClaudeProvider = ClaudeProvider;
exports.ClaudeProvider = ClaudeProvider = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], ClaudeProvider);
//# sourceMappingURL=claude.provider.js.map