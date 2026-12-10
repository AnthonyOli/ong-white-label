import { Test, TestingModule } from '@nestjs/testing';
import { PublicController } from './public.controller.js';
import { PublicService } from './public.service.js';
import { jest } from '@jest/globals';

describe('PublicController', () => {
  let controller: PublicController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PublicController],
      providers: [
        {
          provide: PublicService,
          useValue: {
            getProfile: jest.fn(),
            listAnimals: jest.fn(),
            getAnimal: jest.fn(),
            createAdoptionRequest: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<PublicController>(PublicController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
