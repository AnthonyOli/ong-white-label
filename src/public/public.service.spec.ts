import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Tenant } from '../generated/prisma/client.js';
import {
  AnimalStatus,
  Personality,
  Specie,
} from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { PublicService } from './public.service.js';

describe('PublicService', () => {
  let service: PublicService;
  const prismaMock = {
    animals: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
    adoptionRequest: {
      create: vi.fn(),
    },
  };

  const tenant = {
    id: 'tenant-1',
    slug: 'ong1',
    name: 'ONG 1',
    description: 'Descrição pública',
    whatsapp: '+55 11 99999-0000',
    email: 'contato@ong.org',
    createdAt: new Date(),
    updatedAt: new Date(),
  } as Tenant;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublicService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<PublicService>(PublicService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('getProfile exposes only public tenant fields', () => {
    const profile = service.getProfile(tenant);

    expect(Object.keys(profile).sort()).toEqual(
      ['description', 'email', 'id', 'name', 'slug', 'whatsapp'].sort(),
    );
  });

  it('listAnimals only lists AVAILABLE animals of the tenant', async () => {
    prismaMock.animals.findMany.mockResolvedValue([]);

    await service.listAnimals('tenant-1', {
      specie: Specie.DOG,
      personality: Personality.CALM,
      search: 'rex',
    });

    expect(prismaMock.animals.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          tenantId: 'tenant-1',
          status: AnimalStatus.AVAILABLE,
          specie: Specie.DOG,
          personality: { has: Personality.CALM },
          name: { contains: 'rex', mode: 'insensitive' },
        },
      }),
    );
  });

  it('getAnimal returns a WhatsApp link for the tenant contact', async () => {
    prismaMock.animals.findFirst.mockResolvedValue({
      id: 'animal-1',
      name: 'Rex',
    });

    const result = await service.getAnimal(tenant, 'animal-1');

    expect(result.whatsappUrl).toContain('https://wa.me/5511999990000');
    expect(prismaMock.animals.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'animal-1',
          tenantId: 'tenant-1',
          status: AnimalStatus.AVAILABLE,
        },
      }),
    );
  });

  it('getAnimal hides animals that are not available', async () => {
    prismaMock.animals.findFirst.mockResolvedValue(null);

    await expect(service.getAnimal(tenant, 'animal-1')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('createAdoptionRequest stores the request without returning requester data', async () => {
    prismaMock.animals.findFirst.mockResolvedValue({ id: 'animal-1' });
    prismaMock.adoptionRequest.create.mockResolvedValue({
      id: 'request-1',
      status: 'PENDING',
      animalId: 'animal-1',
      createdAt: new Date(),
    });

    const result = await service.createAdoptionRequest(
      'tenant-1',
      'animal-1',
      {
        requesterName: 'Maria',
        requesterPhone: '11999990000',
      },
    );

    const call = prismaMock.adoptionRequest.create.mock.calls[0][0];
    expect(call.data).toMatchObject({
      tenantId: 'tenant-1',
      animalId: 'animal-1',
    });
    expect(call.select).not.toHaveProperty('requesterPhone');
    expect(call.select).not.toHaveProperty('requesterName');
    expect(result).not.toHaveProperty('requesterPhone');
  });

  it('createAdoptionRequest rejects animals that are not available', async () => {
    prismaMock.animals.findFirst.mockResolvedValue(null);

    await expect(
      service.createAdoptionRequest('tenant-1', 'animal-1', {
        requesterName: 'Maria',
        requesterPhone: '11999990000',
      }),
    ).rejects.toThrow(NotFoundException);
    expect(prismaMock.adoptionRequest.create).not.toHaveBeenCalled();
  });
});
