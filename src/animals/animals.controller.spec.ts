import { Test, TestingModule } from '@nestjs/testing';
import { AnimalsController } from './animals.controller.js';
import { AnimalsService } from './animals.service.js';
import { TokenService } from '../auth/token.service.js';
import { jest } from '@jest/globals';

describe('AnimalsController', () => {
  let controller: AnimalsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AnimalsController],
      providers: [
        TokenService,
        {
          provide: AnimalsService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
            getDashboard: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AnimalsController>(AnimalsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
