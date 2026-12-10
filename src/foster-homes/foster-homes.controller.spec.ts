import { Test, TestingModule } from '@nestjs/testing';
import { FosterHomesController } from './foster-homes.controller.js';
import { FosterHomesService } from './foster-homes.service.js';
import { TokenService } from '../auth/token.service.js';

describe('FosterHomesController', () => {
  let controller: FosterHomesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FosterHomesController],
      providers: [
        TokenService,
        {
          provide: FosterHomesService,
          useValue: {
            create: vi.fn(),
            findAll: vi.fn(),
            findOne: vi.fn(),
            update: vi.fn(),
            remove: vi.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<FosterHomesController>(FosterHomesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
