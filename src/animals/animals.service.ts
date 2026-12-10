import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  Prisma,
  Tenant,
} from '../generated/prisma/client.js';
import {
  AnimalStatus,
  PhotoOwnerType,
  PhotoSubtype,
  Specie,
} from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { StorageService } from '../storage/storage.service.js';
import { CreateAnimalDto } from './dto/create-animal.dto.js';
import { ListAnimalsQueryDto } from './dto/list-animals-query.dto.js';
import { UpdateAnimalDto } from './dto/update-animal.dto.js';

const animalInclude = {
  fosterHome: {
    include: {
      responsible: {
        select: { id: true, name: true, email: true },
      },
    },
  },
  photos: { orderBy: { createdAt: 'asc' } },
} satisfies Prisma.AnimalsInclude;

@Injectable()
export class AnimalsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async create(tenantId: string, dto: CreateAnimalDto) {
    await this.assertFosterHomeInTenant(tenantId, dto.fosterHomeId);
    return this.prisma.animals.create({
      data: {
        tenantId,
        name: dto.name,
        description: dto.description,
        specie: dto.specie,
        personality: dto.personality ?? [],
        birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
        fosterHomeId: dto.fosterHomeId,
        status: dto.status,
        vaccinated: dto.vaccinated,
        neutered: dto.neutered,
        healthNotes: dto.healthNotes,
      },
      include: animalInclude,
    });
  }

  async findAll(tenantId: string, query: ListAnimalsQueryDto) {
    return this.prisma.animals.findMany({
      where: {
        tenantId,
        ...(query.status ? { status: query.status } : {}),
        ...(query.specie ? { specie: query.specie } : {}),
      },
      include: animalInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const animal = await this.prisma.animals.findFirst({
      where: { id, tenantId },
      include: animalInclude,
    });
    if (!animal) {
      throw new NotFoundException('Animal não encontrado');
    }
    return animal;
  }

  async update(tenantId: string, id: string, dto: UpdateAnimalDto) {
    await this.findOne(tenantId, id);
    await this.assertFosterHomeInTenant(tenantId, dto.fosterHomeId);
    const { birthDate, ...rest } = dto;
    return this.prisma.animals.update({
      where: { id },
      data: {
        ...rest,
        ...(birthDate ? { birthDate: new Date(birthDate) } : {}),
      },
      include: animalInclude,
    });
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);
    return this.prisma.animals.delete({ where: { id } });
  }

  async presignPhoto(
    tenant: Pick<Tenant, 'id' | 'slug'>,
    animalId: string,
    contentType: string,
    subtype: PhotoSubtype = PhotoSubtype.GALLERY,
  ) {
    await this.findOne(tenant.id, animalId);
    const key = this.storage.buildPhotoKey(
      tenant.slug,
      animalId,
      contentType,
    );
    const uploadUrl = await this.storage.presignPut(key, contentType);
    const publicUrl = this.storage.publicUrlFor(key);
    const photo = await this.prisma.photo.create({
      data: {
        tenantId: tenant.id,
        type: PhotoOwnerType.ANIMAL,
        subtype,
        animalId,
        key,
        url: publicUrl,
        contentType,
      },
    });
    return { id: photo.id, key, uploadUrl, publicUrl };
  }

  async removePhoto(
    tenant: Pick<Tenant, 'id' | 'slug'>,
    animalId: string,
    key: string,
  ) {
    await this.findOne(tenant.id, animalId);
    const photo = await this.prisma.photo.findFirst({
      where: { key, tenantId: tenant.id, animalId },
    });
    if (!photo) {
      throw new BadRequestException('Foto não encontrada para este animal');
    }
    try {
      await this.storage.deleteObject(key);
    } catch (error) {
      // S3 sem o objeto (legado ou já removido): segue apagando a linha.
      if (
        typeof error !== 'object' ||
        error === null ||
        !('name' in error) ||
        (error as { name?: string }).name !== 'NoSuchKey'
      ) {
        throw error;
      }
    }
    await this.prisma.photo.delete({ where: { id: photo.id } });
    return this.findOne(tenant.id, animalId);
  }

  async getDashboard(tenantId: string) {
    const [total, byStatusRows, bySpecieRows, fosterHomes] =
      await Promise.all([
        this.prisma.animals.count({ where: { tenantId } }),
        this.prisma.animals.groupBy({
          by: ['status'],
          where: { tenantId },
          _count: { _all: true },
        }),
        this.prisma.animals.groupBy({
          by: ['specie'],
          where: { tenantId },
          _count: { _all: true },
        }),
        this.prisma.fosterHome.count({ where: { tenantId } }),
      ]);

    const byStatus = Object.fromEntries(
      Object.values(AnimalStatus).map((status) => [status, 0]),
    ) as Record<AnimalStatus, number>;
    for (const row of byStatusRows) {
      byStatus[row.status] = row._count._all;
    }

    const bySpecies = Object.fromEntries(
      Object.values(Specie).map((specie) => [specie, 0]),
    ) as Record<Specie, number>;
    for (const row of bySpecieRows) {
      bySpecies[row.specie] = row._count._all;
    }

    return { total, byStatus, bySpecies, fosterHomes };
  }

  private async assertFosterHomeInTenant(
    tenantId: string,
    fosterHomeId?: string,
  ): Promise<void> {
    if (!fosterHomeId) {
      return;
    }
    const fosterHome = await this.prisma.fosterHome.findFirst({
      where: { id: fosterHomeId, tenantId },
    });
    if (!fosterHome) {
      throw new BadRequestException(
        'Lar temporário não pertence a esta ONG',
      );
    }
  }
}
