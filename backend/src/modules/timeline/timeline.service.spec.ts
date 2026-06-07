import { TimelineService } from './timeline.service';

const cache = {
  getJson: jest.fn().mockResolvedValue(null),
  setJson: jest.fn().mockResolvedValue(undefined),
} as any;

describe('TimelineService', () => {
  it('groups locations by year in descending visit order', async () => {
    const prisma = {
      location: {
        findMany: jest.fn().mockResolvedValue([
          { id: '1', visitDate: new Date('2025-05-10T00:00:00.000Z') },
          { id: '2', visitDate: new Date('2025-01-01T00:00:00.000Z') },
          { id: '3', visitDate: new Date('2024-12-31T00:00:00.000Z') },
        ]),
      },
    } as any;

    const service = new TimelineService(prisma, cache);
    const result = await service.findAll('user-1');

    expect(result).toHaveLength(2);
    expect(result[0].year).toBe(2025);
    expect(result[0].locations).toHaveLength(2);
    expect(result[1].year).toBe(2024);
    expect(result[1].locations).toHaveLength(1);
  });
});
