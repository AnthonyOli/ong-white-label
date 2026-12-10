import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentTenant } from '../common/decorators/current-tenant.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import type { Tenant } from '../generated/prisma/client.js';
import { AdoptionsService } from './adoptions.service.js';
import { ListAdoptionRequestsQueryDto } from './dto/list-adoption-requests-query.dto.js';
import { UpdateAdoptionStatusDto } from './dto/update-adoption-status.dto.js';

@Controller('adoption-requests')
@UseGuards(AuthGuard, RolesGuard)
export class AdoptionsController {
  constructor(private readonly adoptionsService: AdoptionsService) {}

  @Get()
  findAll(
    @CurrentTenant() tenant: Tenant,
    @Query() query: ListAdoptionRequestsQueryDto,
  ) {
    return this.adoptionsService.findAll(tenant.id, query);
  }

  @Get(':id')
  findOne(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.adoptionsService.findOne(tenant.id, id);
  }

  @Patch(':id/status')
  decide(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAdoptionStatusDto,
  ) {
    return this.adoptionsService.decide(tenant.id, id, dto);
  }
}
