import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import {
  AnimalStatus,
  Specie,
} from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AnimalsService } from './animals.service.js';
import { jest } from '@jest/globals';

describe('AnimalsService', () => {
  let service: AnimalsService;
  const prismaMock = {
    animals: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      groupBy: jest.fn(),
    },
    fosterHome: {
      findFirst: jest.fn(),
      count: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnimalsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<AnimalsService>(AnimalsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('create scopes the animal to the request tenant', async () => {
    prismaMock.fosterHome.findFirst.mockResolvedValue({ id: 'foster-1' });
    prismaMock.animals.create.mockResolvedValue({ id: 'animal-1' });

    await service.create('tenant-1', {
      description: 'SRD dócil',
      specie: Specie.DOG,
      fosterHomeId: 'foster-1',
    });

    expect(prismaMock.animals.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ tenantId: 'tenant-1' }),
      }),
    );
  });

  it('create rejects a foster home from another tenant', async () => {
    prismaMock.fosterHome.findFirst.mockResolvedValue(null);

    await expect(
      service.create('tenant-1', {
        description: 'SRD dócil',
        specie: Specie.DOG,
        fosterHomeId: 'foster-de-outra-ong',
      }),
    ).rejects.toThrow(BadRequestException);
    expect(prismaMock.animals.create).not.toHaveBeenCalled();
  });

  it('findAll filters by tenant, status and specie', async () => {
    prismaMock.animals.findMany.mockResolvedValue([]);

    await service.findAll('tenant-1', {
      status: AnimalStatus.AVAILABLE,
      specie: Specie.CAT,
    });

    expect(prismaMock.animals.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          tenantId: 'tenant-1',
          status: AnimalStatus.AVAILABLE,
          specie: Specie.CAT,
        },
      }),
    );
  });

  it('findOne throws NotFound outside the tenant scope', async () => {
    prismaMock.animals.findFirst.mockResolvedValue(null);

    await expect(
      service.findOne('tenant-1', 'animal-1'),
    ).rejects.toThrow(NotFoundException);
    expect(prismaMock.animals.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'animal-1', tenantId: 'tenant-1' },
      }),
    );
  });

  it('getDashboard fills zero counts for missing statuses', async () => {
    prismaMock.animals.count.mockResolvedValue(3);
    prismaMock.animals.groupBy.mockImplementation(
      async (args: { by: string[] }) =>
        args.by[0] === 'status'
          ? [{ status: AnimalStatus.ADOPTED, _count: { _all: 2 } }]
          : [{ specie: Specie.DOG, _count: { _all: 3 } }],
    );
    prismaMock.fosterHome.count.mockResolvedValue(1);

    const dashboard = await service.getDashboard('tenant-1');

    expect(dashboard.total).toBe(3);
    expect(dashboard.byStatus).toEqual({
      AVAILABLE: 0,
      ADOPTED: 2,
      IN_FOSTER: 0,
    });
    expect(dashboard.bySpecies.DOG).toBe(3);
    expect(dashboard.fosterHomes).toBe(1);
  });
});
