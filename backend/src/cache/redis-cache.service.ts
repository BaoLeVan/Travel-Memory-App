import { createHash } from 'crypto';
import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { CacheKeys, CacheTtlSeconds } from './cache.constants';

@Injectable()
export class RedisCacheService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisCacheService.name);
  private readonly redis: Redis;

  constructor(private readonly configService: ConfigService) {
    this.redis = new Redis({
      host: this.configService.get<string>('REDIS_HOST', 'redis'),
      port: parseInt(this.configService.get<string>('REDIS_PORT', '6379'), 10),
      password: this.configService.get<string>('REDIS_PASSWORD') || undefined,
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableReadyCheck: false,
    });

    this.redis.on('error', (error) => {
      this.logger.warn(`Redis unavailable: ${error.message}`);
    });
  }

  async onModuleDestroy() {
    await this.redis.quit().catch(() => undefined);
  }

  buildHash(payload: unknown): string {
    return createHash('md5').update(JSON.stringify(payload)).digest('hex');
  }

  async getJson<T>(key: string): Promise<T | null> {
    try {
      const value = await this.redis.get(key);
      return value ? (JSON.parse(value) as T) : null;
    } catch {
      return null;
    }
  }

  async setJson(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    try {
      const payload = JSON.stringify(value);
      if (ttlSeconds) {
        await this.redis.set(key, payload, 'EX', ttlSeconds);
        return;
      }
      await this.redis.set(key, payload);
    } catch {
      return;
    }
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    try {
      if (ttlSeconds) {
        await this.redis.set(key, value, 'EX', ttlSeconds);
        return;
      }
      await this.redis.set(key, value);
    } catch {
      return;
    }
  }

  async get(key: string): Promise<string | null> {
    try {
      return await this.redis.get(key);
    } catch {
      return null;
    }
  }

  async incr(key: string): Promise<number> {
    try {
      const value = await this.redis.incr(key);
      await this.redis.expire(key, CacheTtlSeconds.sharedMapViewCounter);
      return value;
    } catch {
      return 0;
    }
  }

  async del(...keys: string[]): Promise<void> {
    if (!keys.length) return;
    try {
      await this.redis.del(...keys);
    } catch {
      return;
    }
  }

  async deleteByPattern(pattern: string): Promise<void> {
    try {
      let cursor = '0';
      do {
        const [nextCursor, keys] = await this.redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
        cursor = nextCursor;
        if (keys.length) {
          await this.redis.del(...keys);
        }
      } while (cursor !== '0');
    } catch {
      return;
    }
  }

  async scanKeys(pattern: string): Promise<string[]> {
    const result: string[] = [];
    try {
      let cursor = '0';
      do {
        const [nextCursor, keys] = await this.redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
        cursor = nextCursor;
        result.push(...keys);
      } while (cursor !== '0');
    } catch {
      return [];
    }

    return result;
  }

  async registerSharedMapSlug(userId: string, slug: string): Promise<void> {
    await this.set(CacheKeys.sharedPublicMapIndex(userId, slug), slug, 7 * 24 * 60 * 60);
  }

  async invalidateUserAnalytics(userId: string): Promise<void> {
    await this.del(
      CacheKeys.locationsCountries(userId),
      CacheKeys.statisticsOverview(userId),
      CacheKeys.statisticsCountries(userId),
      CacheKeys.statisticsCategories(userId),
      CacheKeys.statisticsMonthly(userId),
      CacheKeys.statisticsHeatmap(userId),
      CacheKeys.timelineAll(userId),
    );
    await this.deleteByPattern(CacheKeys.locationsListPattern(userId));
    await this.deleteByPattern(CacheKeys.timelineYear(userId, 0).replace(/:0$/, ':*'));
  }

  async invalidateUserSharedPublicMaps(userId: string): Promise<void> {
    try {
      let cursor = '0';
      do {
        const [nextCursor, keys] = await this.redis.scan(cursor, 'MATCH', CacheKeys.sharedPublicMapPatternByUser(userId), 'COUNT', 100);
        cursor = nextCursor;
        if (!keys.length) continue;

        const slugs = await this.redis.mget(keys);
        const publicKeys = slugs.filter((value): value is string => Boolean(value)).flatMap((slug) => [
          CacheKeys.sharedPublicMap(slug),
          CacheKeys.sharedMapViewCounter(slug),
        ]);
        await this.redis.del(...keys, ...publicKeys);
      } while (cursor !== '0');
    } catch {
      return;
    }
  }

  async invalidateUserTravelData(userId: string): Promise<void> {
    await this.invalidateUserAnalytics(userId);
    await this.invalidateUserSharedPublicMaps(userId);
  }
}
