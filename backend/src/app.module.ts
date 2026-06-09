import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { BullModule } from '@nestjs/bull';

import { PrismaModule } from './prisma/prisma.module';
import { RedisCacheModule } from './cache/redis-cache.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { LocationsModule } from './modules/locations/locations.module';
import { MediaModule } from './modules/media/media.module';
import { TimelineModule } from './modules/timeline/timeline.module';
import { StatisticsModule } from './modules/statistics/statistics.module';
import { SharingModule } from './modules/sharing/sharing.module';
import { AiModule } from './modules/ai/ai.module';
import { HealthModule } from './health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['backend/.env', '.env'],
    }),

    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 60,
      },
    ]),

    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST || 'redis',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD,
      },
    }),

    PrismaModule,
    HealthModule,
    RedisCacheModule,

    AuthModule,
    UsersModule,
    LocationsModule,
    MediaModule,
    TimelineModule,
    StatisticsModule,
    SharingModule,
    AiModule,
  ],
})
export class AppModule {}

