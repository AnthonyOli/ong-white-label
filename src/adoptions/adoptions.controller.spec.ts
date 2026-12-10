import { Test, TestingModule } from '@nestjs/testing';
import { TokenService } from '../auth/token.service.js';
import { AdoptionsController } from './adoptions.controller.js';
import { AdoptionsService } from './adoptions.service.js';
import { jest } from '@jest/globals';

describe('AdoptionsController', () => {
  let controller: AdoptionsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdoptionsController],
      providers: [
        TokenService,
        {
          provide: AdoptionsService,
          useValue: {
            findAll: jest.fn(),
            findOne: jest.fn(),
            decide: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AdoptionsController>(AdoptionsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
