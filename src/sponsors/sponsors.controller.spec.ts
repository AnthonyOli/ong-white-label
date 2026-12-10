import { Test, TestingModule } from '@nestjs/testing';
import { TokenService } from '../auth/token.service.js';
import { SponsorsController } from './sponsors.controller.js';
import { SponsorsService } from './sponsors.service.js';
import { jest } from '@jest/globals';

describe('SponsorsController', () => {
  let controller: SponsorsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SponsorsController],
      providers: [
        TokenService,
        {
          provide: SponsorsService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<SponsorsController>(SponsorsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
