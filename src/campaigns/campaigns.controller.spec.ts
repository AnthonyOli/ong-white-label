import { Test, TestingModule } from '@nestjs/testing';
import { TokenService } from '../auth/token.service.js';
import { CampaignsController } from './campaigns.controller.js';
import { CampaignsService } from './campaigns.service.js';
import { jest } from '@jest/globals';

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
            createCampaign: jest.fn(),
            findAllCampaigns: jest.fn(),
            findOneCampaign: jest.fn(),
            updateCampaign: jest.fn(),
            removeCampaign: jest.fn(),
            createDonation: jest.fn(),
            findAllDonations: jest.fn(),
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
