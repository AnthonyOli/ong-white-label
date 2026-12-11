import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Prisma } from '../generated/prisma/client.js';
import type { Tenant } from '../generated/prisma/client.js';
import { CampaignStatus, Specie } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CampaignsService } from './campaigns.service.js';
import { jest } from '@jest/globals';

describe('CampaignsService', () => {
  let service: CampaignsService;
  const prismaMock = {
    campaign: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    donation: {
      create: jest.fn(),
      findMany: jest.fn(),
      groupBy: jest.fn(),
    },
    sponsor: {
      findFirst: jest.fn(),
    },
    animals: {
      count: jest.fn(),
    },
    campaignAnimal: {
      createMany: jest.fn(),
      deleteMany: jest.fn(),
    },
  };

  const campaignRecord = (overrides: Record<string, unknown> = {}) => ({
    id: 'campaign-1',
    tenantId: 'tenant-1',
    title: 'Ração para os cães',
    description: 'Arrecadação mensal',
    goal: new Prisma.Decimal(200),
    pixKey: null,
    status: CampaignStatus.ACTIVE,
    startsAt: null,
    endsAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    animals: [],
    ...overrides,
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CampaignsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<CampaignsService>(CampaignsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('createCampaign rejects endsAt before startsAt', async () => {
    await expect(
      service.createCampaign('tenant-1', {
        title: 'Campanha',
        description: 'Desc',
        goal: 100,
        startsAt: '2026-02-01',
        endsAt: '2026-01-01',
      }),
    ).rejects.toThrow(BadRequestException);
    expect(prismaMock.campaign.create).not.toHaveBeenCalled();
  });

  it('createCampaign converts the goal to Decimal', async () => {
    prismaMock.campaign.create.mockImplementation(async () =>
      campaignRecord(),
    );

    await service.createCampaign('tenant-1', {
      title: 'Campanha',
      description: 'Desc',
      goal: 150.75,
    });

    const data = prismaMock.campaign.create.mock.calls[0][0].data;
    expect(data.goal).toBeInstanceOf(Prisma.Decimal);
    expect(data.goal.toString()).toBe('150.75');
  });

  it('createCampaign links animals from the same tenant', async () => {
    prismaMock.animals.count.mockResolvedValue(2);
    prismaMock.campaign.create.mockImplementation(async () =>
      campaignRecord(),
    );

    const result = await service.createCampaign('tenant-1', {
      title: 'Campanha',
      description: 'Desc',
      goal: 100,
      animalIds: ['animal-1', 'animal-2'],
    });

    expect(prismaMock.animals.count).toHaveBeenCalledWith({
      where: { id: { in: ['animal-1', 'animal-2'] }, tenantId: 'tenant-1' },
    });
    const data = prismaMock.campaign.create.mock.calls[0][0].data;
    expect(data.animals.createMany.data).toEqual([
      { tenantId: 'tenant-1', animalId: 'animal-1' },
      { tenantId: 'tenant-1', animalId: 'animal-2' },
    ]);
    expect(result.animals).toEqual([]);
  });

  it('createCampaign rejects animals from another tenant', async () => {
    prismaMock.animals.count.mockResolvedValue(0);

    await expect(
      service.createCampaign('tenant-1', {
        title: 'Campanha',
        description: 'Desc',
        goal: 100,
        animalIds: ['animal-de-outra-ong'],
      }),
    ).rejects.toThrow(BadRequestException);
    expect(prismaMock.campaign.create).not.toHaveBeenCalled();
  });

  it('updateCampaign replaces the animal list', async () => {
    prismaMock.campaign.findFirst.mockResolvedValue(campaignRecord());
    prismaMock.animals.count.mockResolvedValue(1);
    prismaMock.campaign.update.mockResolvedValue(campaignRecord());
    prismaMock.donation.groupBy.mockResolvedValue([]);

    await service.updateCampaign('tenant-1', 'campaign-1', {
      animalIds: ['animal-1'],
    });

    expect(prismaMock.campaignAnimal.deleteMany).toHaveBeenCalledWith({
      where: { campaignId: 'campaign-1', tenantId: 'tenant-1' },
    });
    expect(prismaMock.campaignAnimal.createMany).toHaveBeenCalledWith({
      data: [
        { tenantId: 'tenant-1', campaignId: 'campaign-1', animalId: 'animal-1' },
      ],
    });
    expect(prismaMock.campaign.update.mock.calls[0][0].data).not.toHaveProperty(
      'animalIds',
    );
  });

  it('findOneCampaign exposes the linked animals', async () => {
    prismaMock.campaign.findFirst.mockResolvedValue(
      campaignRecord({
        animals: [
          {
            animal: {
              id: 'animal-1',
              name: 'Rex',
              specie: Specie.DOG,
              photos: [],
            },
          },
        ],
      }),
    );
    prismaMock.donation.groupBy.mockResolvedValue([]);

    const result = await service.findOneCampaign('tenant-1', 'campaign-1');

    expect(result.animals).toEqual([
      { id: 'animal-1', name: 'Rex', specie: Specie.DOG, photos: [] },
    ]);
  });

  it('findAllCampaigns includes raised amount and progress', async () => {
    prismaMock.campaign.findMany.mockResolvedValue([campaignRecord()]);
    prismaMock.donation.groupBy.mockResolvedValue([
      {
        campaignId: 'campaign-1',
        _sum: { amount: new Prisma.Decimal(50) },
        _count: { _all: 2 },
      },
    ]);

    const result = await service.findAllCampaigns('tenant-1');

    expect(result[0].raised).toBe('50');
    expect(result[0].progressPercent).toBe(25);
    expect(result[0].donationsCount).toBe(2);
  });

  it('createDonation rejects a campaign from another tenant', async () => {
    prismaMock.campaign.findFirst.mockResolvedValue(null);

    await expect(
      service.createDonation('tenant-1', {
        campaignId: 'campaign-de-outra-ong',
        amount: 10,
      }),
    ).rejects.toThrow(BadRequestException);
    expect(prismaMock.donation.create).not.toHaveBeenCalled();
  });

  it('createDonation records the amount manually as Decimal', async () => {
    prismaMock.campaign.findFirst.mockResolvedValue(campaignRecord());
    prismaMock.donation.create.mockImplementation(
      async ({ data }: { data: Record<string, unknown> }) => ({
        id: 'donation-1',
        ...data,
      }),
    );

    await service.createDonation('tenant-1', {
      campaignId: 'campaign-1',
      amount: 10.5,
    });

    const data = prismaMock.donation.create.mock.calls[0][0].data;
    expect(data.amount).toBeInstanceOf(Prisma.Decimal);
    expect(data.amount.toString()).toBe('10.5');
    expect(data.tenantId).toBe('tenant-1');
  });

  it('listPublicCampaigns falls back to the tenant Pix key', async () => {
    const tenant = {
      id: 'tenant-1',
      pixKey: 'ong@pix.example',
    } as unknown as Tenant;
    prismaMock.campaign.findMany.mockResolvedValue([campaignRecord()]);
    prismaMock.donation.groupBy.mockResolvedValue([]);

    const result = await service.listPublicCampaigns(tenant);

    expect(prismaMock.campaign.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { tenantId: 'tenant-1', status: CampaignStatus.ACTIVE },
      }),
    );
    expect(result[0].pixKey).toBe('ong@pix.example');
  });

  it('getPublicAccountability totals raised without donor data', async () => {
    prismaMock.campaign.findMany.mockResolvedValue([
      campaignRecord({ id: 'campaign-1', goal: new Prisma.Decimal(100) }),
      campaignRecord({ id: 'campaign-2', goal: new Prisma.Decimal(300) }),
    ]);
    prismaMock.donation.groupBy.mockResolvedValue([
      {
        campaignId: 'campaign-1',
        _sum: { amount: new Prisma.Decimal(40) },
        _count: { _all: 1 },
      },
      {
        campaignId: 'campaign-2',
        _sum: { amount: new Prisma.Decimal(60) },
        _count: { _all: 3 },
      },
    ]);

    const result = await service.getPublicAccountability('tenant-1');

    expect(result.totalRaised).toBe('100');
    expect(JSON.stringify(result)).not.toContain('donorName');
    expect(JSON.stringify(result)).not.toContain('sponsorId');
  });
});
