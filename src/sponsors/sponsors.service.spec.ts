import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SponsorsService } from './sponsors.service.js';
import { jest } from '@jest/globals';

describe('SponsorsService', () => {
  let service: SponsorsService;
  const prismaMock = {
    sponsor: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    animals: {
      findFirst: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SponsorsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<SponsorsService>(SponsorsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('create scopes by tenant and converts monthlyAmount to Decimal', async () => {
    prismaMock.animals.findFirst.mockResolvedValue({ id: 'animal-1' });
    prismaMock.sponsor.create.mockImplementation(
      async ({ data }: { data: Record<string, unknown> }) => ({
        id: 'sponsor-1',
        ...data,
      }),
    );

    await service.create('tenant-1', {
      name: 'Ana',
      monthlyAmount: 50.5,
      animalId: 'animal-1',
    });

    const data = prismaMock.sponsor.create.mock.calls[0][0].data;
    expect(data.tenantId).toBe('tenant-1');
    expect(data.monthlyAmount).toBeInstanceOf(Prisma.Decimal);
    expect(data.monthlyAmount.toString()).toBe('50.5');
  });

  it('create rejects an animal from another tenant', async () => {
    prismaMock.animals.findFirst.mockResolvedValue(null);

    await expect(
      service.create('tenant-1', {
        name: 'Ana',
        animalId: 'animal-de-outra-ong',
      }),
    ).rejects.toThrow(BadRequestException);
    expect(prismaMock.sponsor.create).not.toHaveBeenCalled();
  });

  it('findOne throws NotFound outside the tenant scope', async () => {
    prismaMock.sponsor.findFirst.mockResolvedValue(null);

    await expect(
      service.findOne('tenant-1', 'sponsor-1'),
    ).rejects.toThrow(NotFoundException);
    expect(prismaMock.sponsor.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'sponsor-1', tenantId: 'tenant-1' },
      }),
    );
  });
});
