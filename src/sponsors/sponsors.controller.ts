import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentTenant } from '../common/decorators/current-tenant.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import type { Tenant } from '../generated/prisma/client.js';
import { Role } from '../generated/prisma/enums.js';
import { CreateSponsorDto } from './dto/create-sponsor.dto.js';
import { UpdateSponsorDto } from './dto/update-sponsor.dto.js';
import { SponsorsService } from './sponsors.service.js';

@Controller('sponsors')
@UseGuards(AuthGuard, RolesGuard)
export class SponsorsController {
  constructor(private readonly sponsorsService: SponsorsService) {}

  @Post()
  create(@CurrentTenant() tenant: Tenant, @Body() dto: CreateSponsorDto) {
    return this.sponsorsService.create(tenant.id, dto);
  }

  @Get()
  findAll(@CurrentTenant() tenant: Tenant) {
    return this.sponsorsService.findAll(tenant.id);
  }

  @Get(':id')
  findOne(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.sponsorsService.findOne(tenant.id, id);
  }

  @Patch(':id')
  update(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSponsorDto,
  ) {
    return this.sponsorsService.update(tenant.id, id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.sponsorsService.remove(tenant.id, id);
  }
}
