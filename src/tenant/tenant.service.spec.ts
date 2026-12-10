import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { TenantService } from './tenant.service.js';

describe('TenantService', () => {
  let service: TenantService;
  const prismaMock = {
    tenant: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TenantService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<TenantService>(TenantService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('findBySlug returns the tenant by slug', async () => {
    prismaMock.tenant.findUnique.mockResolvedValue({
      id: 'tenant-1',
      slug: 'ong1',
      name: 'ONG 1',
    });

    await expect(service.findBySlug('ong1')).resolves.toMatchObject({
      id: 'tenant-1',
    });
    expect(prismaMock.tenant.findUnique).toHaveBeenCalledWith({
      where: { slug: 'ong1' },
    });
  });

  it('findBySlug caches the resolved tenant', async () => {
    prismaMock.tenant.findUnique.mockResolvedValue({
      id: 'tenant-1',
      slug: 'ong1',
      name: 'ONG 1',
    });

    await service.findBySlug('ong1');
    await service.findBySlug('ong1');

    expect(prismaMock.tenant.findUnique).toHaveBeenCalledTimes(1);
  });

  it('findBySlug returns null for an unknown slug', async () => {
    prismaMock.tenant.findUnique.mockResolvedValue(null);

    await expect(service.findBySlug('inexistente')).resolves.toBeNull();
  });
});
