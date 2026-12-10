import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import type { Prisma as PrismaTypes } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateSponsorDto } from './dto/create-sponsor.dto.js';
import { UpdateSponsorDto } from './dto/update-sponsor.dto.js';

const sponsorInclude = {
  animal: {
    select: { id: true, name: true, specie: true, photos: true },
  },
} satisfies PrismaTypes.SponsorInclude;

@Injectable()
export class SponsorsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateSponsorDto) {
    await this.assertAnimalInTenant(tenantId, dto.animalId);
    return this.prisma.sponsor.create({
      data: {
        tenantId,
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        monthlyAmount:
          dto.monthlyAmount !== undefined
            ? new Prisma.Decimal(dto.monthlyAmount)
            : undefined,
        animalId: dto.animalId,
        showPublic: dto.showPublic,
        active: dto.active,
        notes: dto.notes,
      },
      include: sponsorInclude,
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.sponsor.findMany({
      where: { tenantId },
      include: sponsorInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const sponsor = await this.prisma.sponsor.findFirst({
      where: { id, tenantId },
      include: sponsorInclude,
    });
    if (!sponsor) {
      throw new NotFoundException('Patrocinador não encontrado');
    }
    return sponsor;
  }

  async update(tenantId: string, id: string, dto: UpdateSponsorDto) {
    await this.findOne(tenantId, id);
    await this.assertAnimalInTenant(tenantId, dto.animalId);
    const { monthlyAmount, ...rest } = dto;
    return this.prisma.sponsor.update({
      where: { id },
      data: {
        ...rest,
        ...(monthlyAmount !== undefined
          ? { monthlyAmount: new Prisma.Decimal(monthlyAmount) }
          : {}),
      },
      include: sponsorInclude,
    });
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);
    return this.prisma.sponsor.delete({ where: { id } });
  }

  private async assertAnimalInTenant(
    tenantId: string,
    animalId?: string,
  ): Promise<void> {
    if (!animalId) {
      return;
    }
    const animal = await this.prisma.animals.findFirst({
      where: { id: animalId, tenantId },
    });
    if (!animal) {
      throw new BadRequestException('Animal não pertence a esta ONG');
    }
  }
}
