import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import {
  AdoptionStatus,
  AnimalStatus,
} from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AdoptionsService } from './adoptions.service.js';
import { jest } from '@jest/globals';

describe('AdoptionsService', () => {
  let service: AdoptionsService;
  const prismaMock = {
    adoptionRequest: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    animals: {
      update: jest.fn(),
    },
    $transaction: jest.fn(
      async (operations: Promise<unknown>[]) => Promise.all(operations),
    ),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    prismaMock.$transaction.mockImplementation(
      async (operations: Promise<unknown>[]) => Promise.all(operations),
    );
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdoptionsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<AdoptionsService>(AdoptionsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('findAll scopes requests to the tenant', async () => {
    prismaMock.adoptionRequest.findMany.mockResolvedValue([]);

    await service.findAll('tenant-1', {});

    expect(prismaMock.adoptionRequest.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { tenantId: 'tenant-1' } }),
    );
  });

  it('approving a request marks the animal as ADOPTED', async () => {
    prismaMock.adoptionRequest.findFirst.mockResolvedValue({
      id: 'request-1',
      animalId: 'animal-1',
      status: AdoptionStatus.PENDING,
    });
    prismaMock.adoptionRequest.update.mockResolvedValue({
      id: 'request-1',
      status: AdoptionStatus.APPROVED,
    });
    prismaMock.animals.update.mockResolvedValue({
      id: 'animal-1',
      status: AnimalStatus.ADOPTED,
    });

    const result = await service.decide('tenant-1', 'request-1', {
      status: AdoptionStatus.APPROVED,
    });

    expect(prismaMock.animals.update).toHaveBeenCalledWith({
      where: { id: 'animal-1' },
      data: { status: AnimalStatus.ADOPTED },
    });
    expect(result.status).toBe(AdoptionStatus.APPROVED);
  });

  it('rejecting a request keeps the animal available', async () => {
    prismaMock.adoptionRequest.findFirst.mockResolvedValue({
      id: 'request-1',
      animalId: 'animal-1',
      status: AdoptionStatus.PENDING,
    });
    prismaMock.adoptionRequest.update.mockResolvedValue({
      id: 'request-1',
      status: AdoptionStatus.REJECTED,
    });

    const result = await service.decide('tenant-1', 'request-1', {
      status: AdoptionStatus.REJECTED,
    });

    expect(prismaMock.$transaction).not.toHaveBeenCalled();
    expect(prismaMock.animals.update).not.toHaveBeenCalled();
    expect(result.status).toBe(AdoptionStatus.REJECTED);
  });

  it('rejects deciding an already decided request', async () => {
    prismaMock.adoptionRequest.findFirst.mockResolvedValue({
      id: 'request-1',
      animalId: 'animal-1',
      status: AdoptionStatus.APPROVED,
    });

    await expect(
      service.decide('tenant-1', 'request-1', {
        status: AdoptionStatus.REJECTED,
      }),
    ).rejects.toThrow(ConflictException);
  });
});
