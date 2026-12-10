import { Test, TestingModule } from '@nestjs/testing';
import { AnimalsController } from './animals.controller.js';
import { AnimalsService } from './animals.service.js';
import { TokenService } from '../auth/token.service.js';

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
            create: vi.fn(),
            findAll: vi.fn(),
            findOne: vi.fn(),
            update: vi.fn(),
            remove: vi.fn(),
            getDashboard: vi.fn(),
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
