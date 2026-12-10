import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentTenant } from '../common/decorators/current-tenant.decorator.js';
import type { Tenant } from '../generated/prisma/client.js';
import { CreateAdoptionRequestDto } from './dto/create-adoption-request.dto.js';
import { ListPublicAnimalsQueryDto } from './dto/list-public-animals-query.dto.js';
import { PublicService } from './public.service.js';

@Controller('public')
export class PublicController {
  constructor(private readonly publicService: PublicService) {}

  @Get('profile')
  profile(@CurrentTenant() tenant: Tenant) {
    return this.publicService.getProfile(tenant);
  }

  @Get('animals')
  listAnimals(
    @CurrentTenant() tenant: Tenant,
    @Query() query: ListPublicAnimalsQueryDto,
  ) {
    return this.publicService.listAnimals(tenant.id, query);
  }

  @Get('animals/:id')
  getAnimal(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.publicService.getAnimal(tenant, id);
  }

  @Get('supporters')
  listSupporters(@CurrentTenant() tenant: Tenant) {
    return this.publicService.listSupporters(tenant.id);
  }

  @Get('campaigns')
  listPublicCampaigns(@CurrentTenant() tenant: Tenant) {
    return this.publicService.listPublicCampaigns(tenant);
  }

  @Get('accountability')
  getPublicAccountability(@CurrentTenant() tenant: Tenant) {
    return this.publicService.getPublicAccountability(tenant);
  }

  @Post('animals/:id/adoption-requests')
  createAdoptionRequest(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateAdoptionRequestDto,
  ) {
    return this.publicService.createAdoptionRequest(tenant.id, id, dto);
  }
}
