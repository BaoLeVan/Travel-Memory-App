import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { CacheIntervalsMs, CacheKeys } from '../../cache/cache.constants';
import { RedisCacheService } from '../../cache/redis-cache.service';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SharingViewFlushService implements OnModuleInit, OnModuleDestroy {
  private timer?: NodeJS.Timeout;
  private flushing = false;

  constructor(
    private readonly cache: RedisCacheService,
    private readonly prisma: PrismaService,
  ) {}

  onModuleInit() {
    this.timer = setInterval(() => {
      void this.flushCounters();
    }, CacheIntervalsMs.sharedMapViewFlush);
  }

  onModuleDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  async flushCounters() {
    if (this.flushing) return;
    this.flushing = true;

    try {
      const keys = await this.cache.scanKeys(CacheKeys.sharedMapViewCounterPattern());
      for (const key of keys) {
        const slug = key.replace('sharing:view:', '');
        const rawValue = await this.cache.get(key);
        const increment = Number(rawValue || '0');
        if (!slug || increment <= 0) continue;

        await this.prisma.sharedMap.updateMany({
          where: { slug },
          data: { viewCount: { increment } },
        });
        await this.cache.del(key);
      }
    } finally {
      this.flushing = false;
    }
  }
}
