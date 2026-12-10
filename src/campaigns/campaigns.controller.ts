import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentTenant } from '../common/decorators/current-tenant.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import type { Tenant } from '../generated/prisma/client.js';
import { Role } from '../generated/prisma/enums.js';
import { CampaignsService } from './campaigns.service.js';
import { CreateCampaignDto } from './dto/create-campaign.dto.js';
import { CreateDonationDto } from './dto/create-donation.dto.js';
import { ListDonationsQueryDto } from './dto/list-donations-query.dto.js';
import { UpdateCampaignDto } from './dto/update-campaign.dto.js';

@Controller('campaigns')
@UseGuards(AuthGuard, RolesGuard)
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Post('donations')
  createDonation(
    @CurrentTenant() tenant: Tenant,
    @Body() dto: CreateDonationDto,
  ) {
    return this.campaignsService.createDonation(tenant.id, dto);
  }

  @Get('donations')
  findAllDonations(
    @CurrentTenant() tenant: Tenant,
    @Query() query: ListDonationsQueryDto,
  ) {
    return this.campaignsService.findAllDonations(tenant.id, query);
  }

  @Post()
  createCampaign(
    @CurrentTenant() tenant: Tenant,
    @Body() dto: CreateCampaignDto,
  ) {
    return this.campaignsService.createCampaign(tenant.id, dto);
  }

  @Get()
  findAllCampaigns(@CurrentTenant() tenant: Tenant) {
    return this.campaignsService.findAllCampaigns(tenant.id);
  }

  @Get(':id')
  findOneCampaign(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.campaignsService.findOneCampaign(tenant.id, id);
  }

  @Patch(':id')
  updateCampaign(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCampaignDto,
  ) {
    return this.campaignsService.updateCampaign(tenant.id, id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  removeCampaign(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.campaignsService.removeCampaign(tenant.id, id);
  }
}
