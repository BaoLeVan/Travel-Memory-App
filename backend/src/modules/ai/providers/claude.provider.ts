import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import { AiProvider, TravelContext, LocationInfo } from './ai-provider.interface';

@Injectable()
export class ClaudeProvider implements AiProvider {
  private client: Anthropic;
  private model: string;

  constructor(private readonly configService: ConfigService) {
    this.client = new Anthropic({
      apiKey: this.configService.get<string>('ANTHROPIC_API_KEY'),
    });
    this.model = this.configService.get<string>('ANTHROPIC_MODEL', 'claude-sonnet-4-20250514');
  }

  async generateStory(context: TravelContext): Promise<string> {
    const locationsText = context.locations
      .map(
        (loc) =>
          `- ${loc.title} (${loc.city || ''}, ${loc.country || ''}) - Visited: ${loc.visitDate}${loc.notes ? ` | Notes: ${loc.notes}` : ''}${loc.rating ? ` | Rating: ${loc.rating}/5` : ''}`,
      )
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

  async suggestCaption(imageDescription: string, location: LocationInfo): Promise<string> {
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
}
