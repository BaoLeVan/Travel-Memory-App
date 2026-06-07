"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CacheKeys = exports.CacheIntervalsMs = exports.CacheTtlSeconds = void 0;
exports.CacheTtlSeconds = {
    locationsList: 180,
    locationsCountries: 600,
    statisticsOverview: 300,
    statisticsBreakdown: 600,
    statisticsHeatmap: 300,
    timeline: 300,
    sharedPublicMap: 600,
    sharedMapViewCounter: 7 * 24 * 60 * 60,
};
exports.CacheIntervalsMs = {
    sharedMapViewFlush: 60 * 1000,
};
exports.CacheKeys = {
    locationsList: (userId, queryHash) => `locations:list:${userId}:${queryHash}`,
    locationsListPattern: (userId) => `locations:list:${userId}:*`,
    locationsCountries: (userId) => `locations:countries:${userId}`,
    statisticsOverview: (userId) => `stats:overview:${userId}`,
    statisticsCountries: (userId) => `stats:countries:${userId}`,
    statisticsCategories: (userId) => `stats:categories:${userId}`,
    statisticsMonthly: (userId) => `stats:monthly:${userId}`,
    statisticsHeatmap: (userId) => `stats:heatmap:${userId}`,
    timelineAll: (userId) => `timeline:all:${userId}`,
    timelineYear: (userId, year) => `timeline:year:${userId}:${year}`,
    sharedPublicMap: (slug) => `sharing:public:${slug}`,
    sharedPublicMapPatternByUser: (userId) => `sharing:public-user:${userId}:*`,
    sharedPublicMapIndex: (userId, slug) => `sharing:public-user:${userId}:${slug}`,
    sharedMapViewCounter: (slug) => `sharing:view:${slug}`,
    sharedMapViewCounterPattern: () => 'sharing:view:*',
};
//# sourceMappingURL=cache.constants.js.map