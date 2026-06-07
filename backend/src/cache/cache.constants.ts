export const CacheTtlSeconds = {
  locationsList: 180,
  locationsCountries: 600,
  statisticsOverview: 300,
  statisticsBreakdown: 600,
  statisticsHeatmap: 300,
  timeline: 300,
  sharedPublicMap: 600,
  sharedMapViewCounter: 7 * 24 * 60 * 60,
} as const;

export const CacheIntervalsMs = {
  sharedMapViewFlush: 60 * 1000,
} as const;

export const CacheKeys = {
  locationsList: (userId: string, queryHash: string) => `locations:list:${userId}:${queryHash}`,
  locationsListPattern: (userId: string) => `locations:list:${userId}:*`,
  locationsCountries: (userId: string) => `locations:countries:${userId}`,
  statisticsOverview: (userId: string) => `stats:overview:${userId}`,
  statisticsCountries: (userId: string) => `stats:countries:${userId}`,
  statisticsCategories: (userId: string) => `stats:categories:${userId}`,
  statisticsMonthly: (userId: string) => `stats:monthly:${userId}`,
  statisticsHeatmap: (userId: string) => `stats:heatmap:${userId}`,
  timelineAll: (userId: string) => `timeline:all:${userId}`,
  timelineYear: (userId: string, year: number) => `timeline:year:${userId}:${year}`,
  sharedPublicMap: (slug: string) => `sharing:public:${slug}`,
  sharedPublicMapPatternByUser: (userId: string) => `sharing:public-user:${userId}:*`,
  sharedPublicMapIndex: (userId: string, slug: string) => `sharing:public-user:${userId}:${slug}`,
  sharedMapViewCounter: (slug: string) => `sharing:view:${slug}`,
  sharedMapViewCounterPattern: () => 'sharing:view:*',
};
