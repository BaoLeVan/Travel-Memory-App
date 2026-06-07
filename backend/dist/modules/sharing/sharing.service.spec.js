"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sharing_service_1 = require("./sharing.service");
const cache = {
    getJson: jest.fn().mockResolvedValue(null),
    setJson: jest.fn().mockResolvedValue(undefined),
    del: jest.fn().mockResolvedValue(undefined),
    registerSharedMapSlug: jest.fn().mockResolvedValue(undefined),
    invalidateUserSharedPublicMaps: jest.fn().mockResolvedValue(undefined),
};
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
        };
        const service = new sharing_service_1.SharingService(prisma, cache);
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
        };
        const service = new sharing_service_1.SharingService(prisma, cache);
        await service.create('user-1', {
            title: 'Vietnam trip',
            filters: { countries: ['Vietnam'], categories: ['RESTAURANT'] },
        });
        expect(prisma.sharedMap.create).toHaveBeenCalledWith({
            data: expect.objectContaining({
                userId: 'user-1',
                title: 'Vietnam trip',
                filters: { countries: ['Vietnam'], categories: ['RESTAURANT'] },
            }),
        });
    });
});
//# sourceMappingURL=sharing.service.spec.js.map