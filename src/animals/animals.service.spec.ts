import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import {
  AnimalStatus,
  PhotoSubtype,
  Specie,
} from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { StorageService } from '../storage/storage.service.js';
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
    photo: {
      create: jest.fn(),
      findFirst: jest.fn(),
      delete: jest.fn(),
    },
    fosterHome: {
      findFirst: jest.fn(),
      count: jest.fn(),
    },
  };
  const storageMock = {
    buildPhotoKey: jest.fn(),
    presignPut: jest.fn(),
    deleteObject: jest.fn(),
    publicUrlFor: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnimalsService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: StorageService, useValue: storageMock },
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

  it('presignPhoto creates a photo row and returns upload URLs', async () => {
    prismaMock.animals.findFirst.mockResolvedValue({ id: 'animal-1' });
    storageMock.buildPhotoKey.mockReturnValue('ong1/animals/animal-1/f.jpg');
    storageMock.presignPut.mockResolvedValue('https://s3/upload');
    storageMock.publicUrlFor.mockReturnValue('https://s3/public/f.jpg');
    prismaMock.photo.create.mockResolvedValue({ id: 'photo-1' });
    const tenant = { id: 'tenant-1', slug: 'ong1' };

    const result = await service.presignPhoto(tenant, 'animal-1', 'image/jpeg');

    expect(prismaMock.animals.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'animal-1', tenantId: 'tenant-1' },
      }),
    );
    expect(storageMock.buildPhotoKey).toHaveBeenCalledWith(
      'ong1',
      'animal-1',
      'image/jpeg',
    );
    expect(prismaMock.photo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          tenantId: 'tenant-1',
          animalId: 'animal-1',
          subtype: PhotoSubtype.GALLERY,
          key: 'ong1/animals/animal-1/f.jpg',
          url: 'https://s3/public/f.jpg',
          contentType: 'image/jpeg',
        }),
      }),
    );
    expect(result).toEqual({
      id: 'photo-1',
      key: 'ong1/animals/animal-1/f.jpg',
      uploadUrl: 'https://s3/upload',
      publicUrl: 'https://s3/public/f.jpg',
    });
  });

  it('presignPhoto passes an explicit subtype through', async () => {
    prismaMock.animals.findFirst.mockResolvedValue({ id: 'animal-1' });
    storageMock.buildPhotoKey.mockReturnValue('ong1/animals/animal-1/f.jpg');
    storageMock.presignPut.mockResolvedValue('https://s3/upload');
    storageMock.publicUrlFor.mockReturnValue('https://s3/public/f.jpg');
    prismaMock.photo.create.mockResolvedValue({ id: 'photo-1' });
    const tenant = { id: 'tenant-1', slug: 'ong1' };

    await service.presignPhoto(
      tenant,
      'animal-1',
      'image/jpeg',
      PhotoSubtype.PROFILE,
    );

    expect(prismaMock.photo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ subtype: PhotoSubtype.PROFILE }),
      }),
    );
  });

  it('presignPhoto throws NotFound outside the tenant scope', async () => {
    prismaMock.animals.findFirst.mockResolvedValue(null);
    const tenant = { id: 'tenant-1', slug: 'ong1' };

    await expect(
      service.presignPhoto(tenant, 'animal-1', 'image/jpeg'),
    ).rejects.toThrow(NotFoundException);
    expect(storageMock.presignPut).not.toHaveBeenCalled();
  });

  it('removePhoto deletes from S3 and drops the photo row', async () => {
    prismaMock.animals.findFirst.mockResolvedValue({ id: 'animal-1' });
    prismaMock.photo.findFirst.mockResolvedValue({
      id: 'photo-1',
      key: 'ong1/animals/animal-1/drop.jpg',
    });
    const tenant = { id: 'tenant-1', slug: 'ong1' };

    await service.removePhoto(
      tenant,
      'animal-1',
      'ong1/animals/animal-1/drop.jpg',
    );

    expect(prismaMock.photo.findFirst).toHaveBeenCalledWith({
      where: {
        key: 'ong1/animals/animal-1/drop.jpg',
        tenantId: 'tenant-1',
        animalId: 'animal-1',
      },
    });
    expect(storageMock.deleteObject).toHaveBeenCalledWith(
      'ong1/animals/animal-1/drop.jpg',
    );
    expect(prismaMock.photo.delete).toHaveBeenCalledWith({
      where: { id: 'photo-1' },
    });
  });

  it('removePhoto rejects a key outside the animal', async () => {
    prismaMock.animals.findFirst.mockResolvedValue({ id: 'animal-1' });
    prismaMock.photo.findFirst.mockResolvedValue(null);
    const tenant = { id: 'tenant-1', slug: 'ong1' };

    await expect(
      service.removePhoto(tenant, 'animal-1', 'ong2/animals/other/f.jpg'),
    ).rejects.toThrow(BadRequestException);
    expect(storageMock.deleteObject).not.toHaveBeenCalled();
    expect(prismaMock.photo.delete).not.toHaveBeenCalled();
  });

  it('removePhoto throws NotFound outside the tenant scope', async () => {
    prismaMock.animals.findFirst.mockResolvedValue(null);
    const tenant = { id: 'tenant-1', slug: 'ong1' };

    await expect(
      service.removePhoto(tenant, 'animal-1', 'ong1/animals/animal-1/f.jpg'),
    ).rejects.toThrow(NotFoundException);
    expect(storageMock.deleteObject).not.toHaveBeenCalled();
  });

  it('removePhoto still drops the row when S3 already lost the object', async () => {
    prismaMock.animals.findFirst.mockResolvedValue({ id: 'animal-1' });
    prismaMock.photo.findFirst.mockResolvedValue({
      id: 'photo-1',
      key: 'ong1/animals/animal-1/drop.jpg',
    });
    storageMock.deleteObject.mockRejectedValue(
      Object.assign(new Error('missing'), { name: 'NoSuchKey' }),
    );
    const tenant = { id: 'tenant-1', slug: 'ong1' };

    await service.removePhoto(
      tenant,
      'animal-1',
      'ong1/animals/animal-1/drop.jpg',
    );

    expect(prismaMock.photo.delete).toHaveBeenCalledWith({
      where: { id: 'photo-1' },
    });
  });
});
