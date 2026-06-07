export declare const CacheTtlSeconds: {
    readonly locationsList: 180;
    readonly locationsCountries: 600;
    readonly statisticsOverview: 300;
    readonly statisticsBreakdown: 600;
    readonly statisticsHeatmap: 300;
    readonly timeline: 300;
    readonly sharedPublicMap: 600;
    readonly sharedMapViewCounter: number;
};
export declare const CacheIntervalsMs: {
    readonly sharedMapViewFlush: number;
};
export declare const CacheKeys: {
    locationsList: (userId: string, queryHash: string) => string;
    locationsListPattern: (userId: string) => string;
    locationsCountries: (userId: string) => string;
    statisticsOverview: (userId: string) => string;
    statisticsCountries: (userId: string) => string;
    statisticsCategories: (userId: string) => string;
    statisticsMonthly: (userId: string) => string;
    statisticsHeatmap: (userId: string) => string;
    timelineAll: (userId: string) => string;
    timelineYear: (userId: string, year: number) => string;
    sharedPublicMap: (slug: string) => string;
    sharedPublicMapPatternByUser: (userId: string) => string;
    sharedPublicMapIndex: (userId: string, slug: string) => string;
    sharedMapViewCounter: (slug: string) => string;
    sharedMapViewCounterPattern: () => string;
};
