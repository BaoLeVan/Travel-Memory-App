import { Prisma } from '@prisma/client';
import { SharingService } from './sharing.service';

const cache = {
  getJson: jest.fn().mockResolvedValue(null),
  setJson: jest.fn().mockResolvedValue(undefined),
  del: jest.fn().mockResolvedValue(undefined),
  registerSharedMapSlug: jest.fn().mockResolvedValue(undefined),
  invalidateUserSharedPublicMaps: jest.fn().mockResolvedValue(undefined),
} as any;

describe('SharingService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns current user shared maps ordered by newest first', async () => {
    const sharedMaps = [
      { id: 'map-1', title: 'Newest map' },
      { id: 'map-2', title: 'Older map' },
    ];

    const prisma = {
      sharedMap: {
        findMany: jest.fn().mockResolvedValue(sharedMaps),
      },
    } as any;

    const service = new SharingService(prisma, cache);
    const result = await service.findMine('user-1');

    expect(prisma.sharedMap.findMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      orderBy: { createdAt: 'desc' },
    });
    expect(result).toEqual(sharedMaps);
  });

  it('passes filters as Prisma JSON when creating shared map', async () => {
    const prisma = {
      sharedMap: {
        create: jest.fn().mockResolvedValue({ id: 'map-1', slug: 'slug-1' }),
      },
    } as any;

    const service = new SharingService(prisma, cache);
    await service.create('user-1', {
      title: 'Vietnam trip',
      filters: { countries: ['Vietnam'], categories: ['RESTAURANT'] },
    });

    expect(prisma.sharedMap.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: 'user-1',
        title: 'Vietnam trip',
        filters: { countries: ['Vietnam'], categories: ['RESTAURANT'] } as Prisma.InputJsonValue,
      }),
    });
  });
});
