import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateFosterHomeDto } from './dto/create-foster-home.dto.js';
import { UpdateFosterHomeDto } from './dto/update-foster-home.dto.js';

const fosterHomeInclude = {
  responsible: {
    select: { id: true, name: true, email: true },
  },
  _count: { select: { animals: true } },
} satisfies Prisma.FosterHomeInclude;

@Injectable()
export class FosterHomesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateFosterHomeDto) {
    await this.assertResponsibleInTenant(tenantId, dto.responsibleId);
    return this.prisma.fosterHome.create({
      data: {
        tenantId,
        name: dto.name,
        coordinates: dto.coordinates,
        street: dto.street,
        number: dto.number,
        state: dto.state,
        country: dto.country,
        responsibleId: dto.responsibleId,
      },
      include: fosterHomeInclude,
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.fosterHome.findMany({
      where: { tenantId },
      include: fosterHomeInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const fosterHome = await this.prisma.fosterHome.findFirst({
      where: { id, tenantId },
      include: fosterHomeInclude,
    });
    if (!fosterHome) {
      throw new NotFoundException('Lar temporário não encontrado');
    }
    return fosterHome;
  }

  async update(tenantId: string, id: string, dto: UpdateFosterHomeDto) {
    await this.findOne(tenantId, id);
    await this.assertResponsibleInTenant(tenantId, dto.responsibleId);
    return this.prisma.fosterHome.update({
      where: { id },
      data: dto,
      include: fosterHomeInclude,
    });
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);
    return this.prisma.fosterHome.delete({ where: { id } });
  }

  private async assertResponsibleInTenant(
    tenantId: string,
    responsibleId?: string,
  ): Promise<void> {
    if (!responsibleId) {
      return;
    }
    const responsible = await this.prisma.user.findFirst({
      where: { id: responsibleId, tenantId },
    });
    if (!responsible) {
      throw new BadRequestException(
        'Responsável não pertence a esta ONG',
      );
    }
  }
}
