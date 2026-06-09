import { Injectable, Inject } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AiProvider, TravelContext } from './providers/ai-provider.interface';

@Injectable()
export class AiService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('AI_PROVIDER') private readonly aiProvider: AiProvider,
  ) {}

  async generateStory(userId: string, locationIds: string[], userPrompt?: string) {
    const locations = await this.prisma.location.findMany({
      where: {
        id: { in: locationIds },
        userId,
      },
      orderBy: { visitDate: 'asc' },
    });

    const context: TravelContext = {
      locations: locations.map((loc: Prisma.LocationGetPayload<Record<string, never>>) => ({
        title: loc.title,
        country: loc.country ?? undefined,
        city: loc.city ?? undefined,
        visitDate: loc.visitDate.toISOString(),
        description: loc.description ?? undefined,
        notes: loc.notes ?? undefined,
        category: loc.category,
        rating: loc.rating ?? undefined,
      })),
      userPrompt,
    };

    const storyContent = await this.aiProvider.generateStory(context);

    const titleMatch = storyContent.match(/^#\s+(.+)$/m);
    const title = titleMatch ? titleMatch[1] : 'My Travel Story';

    const story = await this.prisma.aiStory.create({
      data: {
        userId,
        title,
        content: storyContent,
        prompt: userPrompt || 'Generate a travel story',
        locationIds,
      },
    });

    return story;
  }

  async suggestCaption(userId: string, locationId: string, imageDescription: string) {
    const location = await this.prisma.location.findFirst({
      where: { id: locationId, userId },
    });

    if (!location) {
      throw new Error('Location not found');
    }

    return this.aiProvider.suggestCaption(imageDescription, {
      title: location.title,
      country: location.country ?? undefined,
      city: location.city ?? undefined,
      category: location.category,
    });
  }

  async getStories(userId: string) {
    return this.prisma.aiStory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getStory(id: string, userId: string) {
    return this.prisma.aiStory.findFirst({
      where: { id, userId },
    });
  }

  async deleteStory(id: string, userId: string) {
    await this.prisma.aiStory.deleteMany({
      where: { id, userId },
    });
    return { message: 'Story deleted successfully' };
  }
}
