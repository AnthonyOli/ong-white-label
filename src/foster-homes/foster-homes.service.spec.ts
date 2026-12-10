import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { FosterHomesService } from './foster-homes.service.js';
import { jest } from '@jest/globals';

describe('FosterHomesService', () => {
  let service: FosterHomesService;
  const prismaMock = {
    fosterHome: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    user: {
      findFirst: jest.fn(),
    },
  };

  const validDto = {
    name: 'Casa da Maria',
    coordinates: '-23.5505,-46.6333',
    street: 'Rua das Flores',
    number: '123',
    state: 'SP',
    country: 'BR',
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FosterHomesService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<FosterHomesService>(FosterHomesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('create scopes the foster home to the request tenant', async () => {
    prismaMock.fosterHome.create.mockResolvedValue({ id: 'foster-1' });

    await service.create('tenant-1', validDto);

    expect(prismaMock.fosterHome.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ tenantId: 'tenant-1' }),
      }),
    );
  });

  it('create rejects a responsible from another tenant', async () => {
    prismaMock.user.findFirst.mockResolvedValue(null);

    await expect(
      service.create('tenant-1', {
        ...validDto,
        responsibleId: 'user-de-outra-ong',
      }),
    ).rejects.toThrow(BadRequestException);
    expect(prismaMock.fosterHome.create).not.toHaveBeenCalled();
  });

  it('findAll only returns foster homes of the tenant', async () => {
    prismaMock.fosterHome.findMany.mockResolvedValue([]);

    await service.findAll('tenant-1');

    expect(prismaMock.fosterHome.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { tenantId: 'tenant-1' } }),
    );
  });
});
