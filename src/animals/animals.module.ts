import { Module } from '@nestjs/common';
import { StorageService } from '../storage/storage.service.js';
import { AnimalsService } from './animals.service.js';
import { AnimalsController } from './animals.controller.js';

@Module({
  controllers: [AnimalsController],
  providers: [AnimalsService, StorageService],
})
export class AnimalsModule {}
