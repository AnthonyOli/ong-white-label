import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import type { Tenant } from '../generated/prisma/client.js';
import { CampaignStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCampaignDto } from './dto/create-campaign.dto.js';
import { CreateDonationDto } from './dto/create-donation.dto.js';
import { ListDonationsQueryDto } from './dto/list-donations-query.dto.js';
import { UpdateCampaignDto } from './dto/update-campaign.dto.js';

const campaignAnimalSelect = {
  id: true,
  name: true,
  specie: true,
  photos: true,
} satisfies Prisma.AnimalsSelect;

const campaignInclude = {
  animals: { include: { animal: { select: campaignAnimalSelect } } },
} satisfies Prisma.CampaignInclude;

type CampaignWithAnimals = Prisma.CampaignGetPayload<{
  include: typeof campaignInclude;
}>;

interface CampaignStats {
  raised: Prisma.Decimal;
  donationsCount: number;
}

@Injectable()
export class CampaignsService {
  constructor(private readonly prisma: PrismaService) {}

  async createCampaign(tenantId: string, dto: CreateCampaignDto) {
    this.assertDateRange(dto.startsAt, dto.endsAt);
    const animalIds = await this.assertAnimalsInTenant(
      tenantId,
      dto.animalIds,
    );
    const campaign = await this.prisma.campaign.create({
      data: {
        tenantId,
        title: dto.title,
        description: dto.description,
        goal: new Prisma.Decimal(dto.goal),
        pixKey: dto.pixKey,
        status: dto.status,
        startsAt: dto.startsAt ? new Date(dto.startsAt) : undefined,
        endsAt: dto.endsAt ? new Date(dto.endsAt) : undefined,
        ...(animalIds.length > 0
          ? {
              animals: {
                createMany: {
                  data: animalIds.map((animalId) => ({
                    tenantId,
                    animalId,
                  })),
                },
              },
            }
          : {}),
      },
      include: campaignInclude,
    });
    return this.toCampaignResponse(campaign, {
      raised: new Prisma.Decimal(0),
      donationsCount: 0,
    });
  }

  async findAllCampaigns(tenantId: string) {
    const campaigns = await this.prisma.campaign.findMany({
      where: { tenantId },
      include: campaignInclude,
      orderBy: { createdAt: 'desc' },
    });
    const stats = await this.raisedByCampaign(
      tenantId,
      campaigns.map((campaign) => campaign.id),
    );
    return campaigns.map((campaign) =>
      this.toCampaignResponse(
        campaign,
        stats.get(campaign.id) ?? this.emptyStats(),
      ),
    );
  }

  async findOneCampaign(tenantId: string, id: string) {
    const campaign = await this.findCampaignOrThrow(tenantId, id);
    const stats = await this.raisedByCampaign(tenantId, [id]);
    return this.toCampaignResponse(
      campaign,
      stats.get(id) ?? this.emptyStats(),
    );
  }

  async updateCampaign(
    tenantId: string,
    id: string,
    dto: UpdateCampaignDto,
  ) {
    const campaign = await this.findCampaignOrThrow(tenantId, id);
    this.assertDateRange(
      dto.startsAt ?? campaign.startsAt?.toISOString(),
      dto.endsAt ?? campaign.endsAt?.toISOString(),
    );
    const { goal, startsAt, endsAt, animalIds, ...rest } = dto;
    await this.prisma.campaign.update({
      where: { id },
      data: {
        ...rest,
        ...(goal !== undefined
          ? { goal: new Prisma.Decimal(goal) }
          : {}),
        ...(startsAt ? { startsAt: new Date(startsAt) } : {}),
        ...(endsAt ? { endsAt: new Date(endsAt) } : {}),
      },
    });
    if (animalIds !== undefined) {
      await this.replaceCampaignAnimals(tenantId, id, animalIds);
    }
    const updated = await this.findCampaignOrThrow(tenantId, id);
    const stats = await this.raisedByCampaign(tenantId, [id]);
    return this.toCampaignResponse(
      updated,
      stats.get(id) ?? this.emptyStats(),
    );
  }

  async removeCampaign(tenantId: string, id: string) {
    await this.findCampaignOrThrow(tenantId, id);
    return this.prisma.campaign.delete({ where: { id } });
  }

  async createDonation(tenantId: string, dto: CreateDonationDto) {
    const campaign = await this.prisma.campaign.findFirst({
      where: { id: dto.campaignId, tenantId },
    });
    if (!campaign) {
      throw new BadRequestException(
        'Campanha não pertence a esta ONG',
      );
    }
    if (dto.sponsorId) {
      const sponsor = await this.prisma.sponsor.findFirst({
        where: { id: dto.sponsorId, tenantId },
      });
      if (!sponsor) {
        throw new BadRequestException(
          'Patrocinador não pertence a esta ONG',
        );
      }
    }
    return this.prisma.donation.create({
      data: {
        tenantId,
        campaignId: dto.campaignId,
        sponsorId: dto.sponsorId,
        donorName: dto.donorName,
        amount: new Prisma.Decimal(dto.amount),
        receivedAt: dto.receivedAt ? new Date(dto.receivedAt) : undefined,
        notes: dto.notes,
      },
      include: {
        campaign: { select: { id: true, title: true } },
        sponsor: { select: { id: true, name: true } },
      },
    });
  }

  async findAllDonations(
    tenantId: string,
    query: ListDonationsQueryDto,
  ) {
    return this.prisma.donation.findMany({
      where: {
        tenantId,
        ...(query.campaignId ? { campaignId: query.campaignId } : {}),
      },
      include: {
        campaign: { select: { id: true, title: true } },
        sponsor: { select: { id: true, name: true } },
      },
      orderBy: { receivedAt: 'desc' },
    });
  }

  async listPublicCampaigns(tenant: Tenant) {
    const campaigns = await this.prisma.campaign.findMany({
      where: { tenantId: tenant.id, status: CampaignStatus.ACTIVE },
      include: campaignInclude,
      orderBy: { createdAt: 'desc' },
    });
    const stats = await this.raisedByCampaign(
      tenant.id,
      campaigns.map((campaign) => campaign.id),
    );
    return campaigns.map((campaign) =>
      this.toCampaignResponse(
        campaign,
        stats.get(campaign.id) ?? this.emptyStats(),
        campaign.pixKey ?? tenant.pixKey,
      ),
    );
  }

  async getPublicAccountability(tenantId: string) {
    const campaigns = await this.prisma.campaign.findMany({
      where: { tenantId },
      include: campaignInclude,
      orderBy: { createdAt: 'desc' },
    });
    const stats = await this.raisedByCampaign(
      tenantId,
      campaigns.map((campaign) => campaign.id),
    );
    let totalRaised = new Prisma.Decimal(0);
    const mapped = campaigns.map((campaign) => {
      const campaignStats =
        stats.get(campaign.id) ?? this.emptyStats();
      totalRaised = totalRaised.plus(campaignStats.raised);
      return this.toCampaignResponse(campaign, campaignStats);
    });
    return { totalRaised: totalRaised.toString(), campaigns: mapped };
  }

  private async findCampaignOrThrow(
    tenantId: string,
    id: string,
  ): Promise<CampaignWithAnimals> {
    const campaign = await this.prisma.campaign.findFirst({
      where: { id, tenantId },
      include: campaignInclude,
    });
    if (!campaign) {
      throw new NotFoundException('Campanha não encontrada');
    }
    return campaign;
  }

  private async assertAnimalsInTenant(
    tenantId: string,
    animalIds?: string[],
  ): Promise<string[]> {
    const uniqueIds = [...new Set(animalIds ?? [])];
    if (uniqueIds.length === 0) {
      return uniqueIds;
    }
    const count = await this.prisma.animals.count({
      where: { id: { in: uniqueIds }, tenantId },
    });
    if (count !== uniqueIds.length) {
      throw new BadRequestException('Animal não pertence a esta ONG');
    }
    return uniqueIds;
  }

  private async replaceCampaignAnimals(
    tenantId: string,
    campaignId: string,
    animalIds: string[],
  ): Promise<void> {
    const uniqueIds = await this.assertAnimalsInTenant(
      tenantId,
      animalIds,
    );
    await this.prisma.campaignAnimal.deleteMany({
      where: { campaignId, tenantId },
    });
    if (uniqueIds.length > 0) {
      await this.prisma.campaignAnimal.createMany({
        data: uniqueIds.map((animalId) => ({
          tenantId,
          campaignId,
          animalId,
        })),
      });
    }
  }

  private async raisedByCampaign(
    tenantId: string,
    campaignIds: string[],
  ): Promise<Map<string, CampaignStats>> {
    const stats = new Map<string, CampaignStats>();
    if (campaignIds.length === 0) {
      return stats;
    }
    const rows = await this.prisma.donation.groupBy({
      by: ['campaignId'],
      where: { tenantId, campaignId: { in: campaignIds } },
      _sum: { amount: true },
      _count: { _all: true },
    });
    for (const row of rows) {
      stats.set(row.campaignId, {
        raised: row._sum.amount ?? new Prisma.Decimal(0),
        donationsCount: row._count._all,
      });
    }
    return stats;
  }

  private emptyStats(): CampaignStats {
    return { raised: new Prisma.Decimal(0), donationsCount: 0 };
  }

  private progressPercent(
    goal: Prisma.Decimal,
    raised: Prisma.Decimal,
  ): number {
    if (goal.isZero()) {
      return 0;
    }
    const percent = raised.mul(100).div(goal).toNumber();
    return Math.round(percent * 100) / 100;
  }

  private toCampaignResponse(
    campaign: CampaignWithAnimals,
    stats: CampaignStats,
    pixKey?: string | null,
  ) {
    return {
      ...campaign,
      animals: campaign.animals.map((link) => link.animal),
      goal: campaign.goal.toString(),
      raised: stats.raised.toString(),
      donationsCount: stats.donationsCount,
      progressPercent: this.progressPercent(campaign.goal, stats.raised),
      pixKey: pixKey !== undefined ? pixKey : campaign.pixKey,
    };
  }

  private assertDateRange(
    startsAt?: string | null,
    endsAt?: string | null,
  ): void {
    if (startsAt && endsAt && new Date(endsAt) < new Date(startsAt)) {
      throw new BadRequestException(
        'A data final deve ser maior ou igual à data inicial',
      );
    }
  }
}
