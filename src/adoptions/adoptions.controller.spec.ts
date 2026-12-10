import { Test, TestingModule } from '@nestjs/testing';
import { TokenService } from '../auth/token.service.js';
import { AdoptionsController } from './adoptions.controller.js';
import { AdoptionsService } from './adoptions.service.js';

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
            findAll: vi.fn(),
            findOne: vi.fn(),
            decide: vi.fn(),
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
