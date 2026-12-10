import { Test, TestingModule } from '@nestjs/testing';
import { PublicController } from './public.controller.js';
import { PublicService } from './public.service.js';

describe('PublicController', () => {
  let controller: PublicController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PublicController],
      providers: [
        {
          provide: PublicService,
          useValue: {
            getProfile: vi.fn(),
            listAnimals: vi.fn(),
            getAnimal: vi.fn(),
            createAdoptionRequest: vi.fn(),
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
