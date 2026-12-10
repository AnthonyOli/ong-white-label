import { Module } from '@nestjs/common';
import { CampaignsModule } from '../campaigns/campaigns.module.js';
import { PublicController } from './public.controller.js';
import { PublicService } from './public.service.js';

@Module({
  imports: [CampaignsModule],
  controllers: [PublicController],
  providers: [PublicService],
})
export class PublicModule {}
