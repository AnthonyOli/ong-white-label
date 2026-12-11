import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma, Tenant } from '../generated/prisma/client.js';
import { AnimalStatus } from '../generated/prisma/enums.js';
import { CampaignsService } from '../campaigns/campaigns.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateAdoptionRequestDto } from './dto/create-adoption-request.dto.js';
import { ListPublicAnimalsQueryDto } from './dto/list-public-animals-query.dto.js';

const publicAnimalSelect = {
  id: true,
  name: true,
  description: true,
  specie: true,
  personality: true,
  birthDate: true,
  photos: true,
  status: true,
  vaccinated: true,
  neutered: true,
} satisfies Prisma.AnimalsSelect;

function buildWhatsAppUrl(
  whatsapp: string | null,
  animalName: string | null,
): string | null {
  if (!whatsapp) {
    return null;
  }
  const digits = whatsapp.replace(/\D/g, '');
  if (!digits) {
    return null;
  }
  const text = encodeURIComponent(
    `Olá! Tenho interesse no(a) ${animalName ?? 'animal'} que vi no site da ONG.`,
  );
  return `https://wa.me/${digits}?text=${text}`;
}

@Injectable()
export class PublicService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly campaignsService: CampaignsService,
  ) {}

  getProfile(tenant: Tenant) {
    return {
      id: tenant.id,
      slug: tenant.slug,
      name: tenant.name,
      description: tenant.description,
      whatsapp: tenant.whatsapp,
      email: tenant.email,
      pixKey: tenant.pixKey,
    };
  }

  async listSupporters(tenantId: string) {
    return this.prisma.sponsor.findMany({
      where: { tenantId, active: true, showPublic: true },
      select: {
        id: true,
        name: true,
        animal: {
          select: { id: true, name: true, specie: true, photos: true },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  listPublicCampaigns(tenant: Tenant) {
    return this.campaignsService.listPublicCampaigns(tenant);
  }

  getPublicAccountability(tenant: Tenant) {
    return this.campaignsService.getPublicAccountability(tenant.id);
  }

  async listAnimals(tenantId: string, query: ListPublicAnimalsQueryDto) {
    return this.prisma.animals.findMany({
      where: {
        tenantId,
        status: AnimalStatus.AVAILABLE,
        ...(query.specie ? { specie: query.specie } : {}),
        ...(query.personality
          ? { personality: { has: query.personality } }
          : {}),
        ...(query.search
          ? { name: { contains: query.search, mode: 'insensitive' } }
          : {}),
      },
      select: publicAnimalSelect,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAnimal(tenant: Tenant, id: string) {
    const animal = await this.prisma.animals.findFirst({
      where: {
        id,
        tenantId: tenant.id,
        status: AnimalStatus.AVAILABLE,
      },
      select: { ...publicAnimalSelect, healthNotes: true },
    });
    if (!animal) {
      throw new NotFoundException('Animal não encontrado');
    }
    return {
      animal,
      whatsapp: tenant.whatsapp,
      whatsappUrl: buildWhatsAppUrl(tenant.whatsapp, animal.name),
    };
  }

  async createAdoptionRequest(
    tenantId: string,
    animalId: string,
    dto: CreateAdoptionRequestDto,
  ) {
    const animal = await this.prisma.animals.findFirst({
      where: {
        id: animalId,
        tenantId,
        status: AnimalStatus.AVAILABLE,
      },
      select: { id: true },
    });
    if (!animal) {
      throw new NotFoundException('Animal não encontrado');
    }
    return this.prisma.adoptionRequest.create({
      data: {
        tenantId,
        animalId,
        requesterName: dto.requesterName,
        requesterPhone: dto.requesterPhone,
        requesterEmail: dto.requesterEmail,
        message: dto.message,
      },
      select: { id: true, status: true, animalId: true, createdAt: true },
    });
  }
}
