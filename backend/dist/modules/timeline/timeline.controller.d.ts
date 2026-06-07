import { TimelineService } from './timeline.service';
export declare class TimelineController {
    private readonly timelineService;
    constructor(timelineService: TimelineService);
    findAll(req: any): Promise<{
        year: number;
        locations: ({
            visitDate: Date;
        } & Record<string, unknown>)[];
    }[]>;
    findByYear(req: any, year: number): Promise<{}>;
}
