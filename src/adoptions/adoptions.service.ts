import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import {
  AdoptionStatus,
  AnimalStatus,
} from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ListAdoptionRequestsQueryDto } from './dto/list-adoption-requests-query.dto.js';
import { UpdateAdoptionStatusDto } from './dto/update-adoption-status.dto.js';

const adoptionRequestInclude = {
  animal: {
    select: {
      id: true,
      name: true,
      specie: true,
      photos: true,
      status: true,
    },
  },
} satisfies Prisma.AdoptionRequestInclude;

@Injectable()
export class AdoptionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string, query: ListAdoptionRequestsQueryDto) {
    return this.prisma.adoptionRequest.findMany({
      where: {
        tenantId,
        ...(query.status ? { status: query.status } : {}),
      },
      include: adoptionRequestInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const request = await this.prisma.adoptionRequest.findFirst({
      where: { id, tenantId },
      include: adoptionRequestInclude,
    });
    if (!request) {
      throw new NotFoundException('Pedido de adoção não encontrado');
    }
    return request;
  }

  async decide(
    tenantId: string,
    id: string,
    dto: UpdateAdoptionStatusDto,
  ) {
    const request = await this.findOne(tenantId, id);
    if (request.status !== AdoptionStatus.PENDING) {
      throw new ConflictException(
        'Este pedido de adoção já foi decidido',
      );
    }
    if (dto.status === AdoptionStatus.APPROVED) {
      const [updated] = await this.prisma.$transaction([
        this.prisma.adoptionRequest.update({
          where: { id },
          data: { status: dto.status },
          include: adoptionRequestInclude,
        }),
        this.prisma.animals.update({
          where: { id: request.animalId },
          data: { status: AnimalStatus.ADOPTED },
        }),
      ]);
      return updated;
    }
    return this.prisma.adoptionRequest.update({
      where: { id },
      data: { status: dto.status },
      include: adoptionRequestInclude,
    });
  }
}
