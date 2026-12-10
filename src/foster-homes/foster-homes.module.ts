import { Module } from '@nestjs/common';
import { FosterHomesController } from './foster-homes.controller.js';
import { FosterHomesService } from './foster-homes.service.js';

@Module({
  controllers: [FosterHomesController],
  providers: [FosterHomesService],
})
export class FosterHomesModule {}
