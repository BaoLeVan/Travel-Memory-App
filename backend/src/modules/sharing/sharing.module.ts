import { Module } from '@nestjs/common';
import { SharingController } from './sharing.controller';
import { SharingService } from './sharing.service';
import { SharingViewFlushService } from './sharing-view-flush.service';

@Module({
  controllers: [SharingController],
  providers: [SharingService, SharingViewFlushService],
})
export class SharingModule {}
