import { StatisticsService } from './statistics.service';
export declare class StatisticsController {
    private readonly statisticsService;
    constructor(statisticsService: StatisticsService);
    overview(req: any): Promise<{}>;
    countries(req: any): Promise<{}>;
    categories(req: any): Promise<{}>;
    monthly(req: any): Promise<unknown>;
    heatmap(req: any): Promise<{}>;
}
