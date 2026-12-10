import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Tenant } from '../generated/prisma/client.js';
import { isKnownPrismaError } from '../prisma/prisma-errors.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTenantDto } from './dto/create-tenant.dto.js';
import { UpdateTenantDto } from './dto/update-tenant.dto.js';

const SLUG_CACHE_TTL_MS = 60_000;

@Injectable()
export class TenantService {
  private readonly slugCache = new Map<
    string,
    { tenant: Tenant; expiresAt: number }
  >();

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateTenantDto): Promise<Tenant> {
    try {
      const tenant = await this.prisma.tenant.create({ data: dto });
      this.slugCache.clear();
      return tenant;
    } catch (error) {
      if (
        isKnownPrismaError(error, 'P2002')
      ) {
        throw new ConflictException(
          'Já existe uma ONG com este slug',
        );
      }
      throw error;
    }
  }

  async findAll(): Promise<Tenant[]> {
    return this.prisma.tenant.findMany({ orderBy: { createdAt: 'asc' } });
  }

  async findOne(id: string): Promise<Tenant> {
    const tenant = await this.prisma.tenant.findUnique({ where: { id } });
    if (!tenant) {
      throw new NotFoundException('Tenant não encontrado');
    }
    return tenant;
  }

  async findBySlug(slug: string): Promise<Tenant | null> {
    const cached = this.slugCache.get(slug);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.tenant;
    }
    const tenant = await this.prisma.tenant.findUnique({
      where: { slug },
    });
    if (tenant) {
      this.slugCache.set(slug, {
        tenant,
        expiresAt: Date.now() + SLUG_CACHE_TTL_MS,
      });
    }
    return tenant;
  }

  async update(id: string, dto: UpdateTenantDto): Promise<Tenant> {
    try {
      const tenant = await this.prisma.tenant.update({
        where: { id },
        data: dto,
      });
      this.slugCache.clear();
      return tenant;
    } catch (error) {
      if (
        isKnownPrismaError(error, 'P2002')
      ) {
        throw new ConflictException('Já existe uma ONG com este slug');
      }
      if (
        isKnownPrismaError(error, 'P2025')
      ) {
        throw new NotFoundException('Tenant não encontrado');
      }
      throw error;
    }
  }

  async remove(id: string): Promise<Tenant> {
    try {
      const tenant = await this.prisma.tenant.delete({ where: { id } });
      this.slugCache.clear();
      return tenant;
    } catch (error) {
      if (
        isKnownPrismaError(error, 'P2025')
      ) {
        throw new NotFoundException('Tenant não encontrado');
      }
      throw error;
    }
  }
}
