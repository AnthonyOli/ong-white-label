import { Test, TestingModule } from '@nestjs/testing';
import { TokenService } from '../auth/token.service.js';
import { CampaignsController } from './campaigns.controller.js';
import { CampaignsService } from './campaigns.service.js';

describe('CampaignsController', () => {
  let controller: CampaignsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CampaignsController],
      providers: [
        TokenService,
        {
          provide: CampaignsService,
          useValue: {
            createCampaign: vi.fn(),
            findAllCampaigns: vi.fn(),
            findOneCampaign: vi.fn(),
            updateCampaign: vi.fn(),
            removeCampaign: vi.fn(),
            createDonation: vi.fn(),
            findAllDonations: vi.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<CampaignsController>(CampaignsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
