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
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentTenant } from '../common/decorators/current-tenant.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { TenantSwagger } from '../common/decorators/tenant-swagger.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import type { Tenant } from '../generated/prisma/client.js';
import { Role } from '../generated/prisma/enums.js';
import { CampaignsService } from './campaigns.service.js';
import { CreateCampaignDto } from './dto/create-campaign.dto.js';
import { CreateDonationDto } from './dto/create-donation.dto.js';
import { ListDonationsQueryDto } from './dto/list-donations-query.dto.js';
import { UpdateCampaignDto } from './dto/update-campaign.dto.js';

@ApiTags('campaigns')
@ApiBearerAuth()
@TenantSwagger()
@ApiUnauthorizedResponse({ description: 'Token de acesso ausente ou inválido' })
@ApiForbiddenResponse({
  description: 'Acesso restrito aos papéis exigidos para esta operação',
})
@Controller('campaigns')
@UseGuards(AuthGuard, RolesGuard)
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @ApiOperation({ summary: 'Registrar valor recebido de uma campanha' })
  @ApiBadRequestResponse({ description: 'Dados inválidos na validação' })
  @Post('donations')
  createDonation(
    @CurrentTenant() tenant: Tenant,
    @Body() dto: CreateDonationDto,
  ) {
    return this.campaignsService.createDonation(tenant.id, dto);
  }

  @ApiOperation({ summary: 'Listar doações registradas' })
  @ApiBadRequestResponse({ description: 'Parâmetros de consulta inválidos' })
  @Get('donations')
  findAllDonations(
    @CurrentTenant() tenant: Tenant,
    @Query() query: ListDonationsQueryDto,
  ) {
    return this.campaignsService.findAllDonations(tenant.id, query);
  }

  @ApiOperation({ summary: 'Criar campanha' })
  @ApiBadRequestResponse({ description: 'Dados inválidos na validação' })
  @Post()
  createCampaign(
    @CurrentTenant() tenant: Tenant,
    @Body() dto: CreateCampaignDto,
  ) {
    return this.campaignsService.createCampaign(tenant.id, dto);
  }

  @ApiOperation({ summary: 'Listar campanhas da ONG' })
  @Get()
  findAllCampaigns(@CurrentTenant() tenant: Tenant) {
    return this.campaignsService.findAllCampaigns(tenant.id);
  }

  @ApiOperation({ summary: 'Buscar campanha por ID' })
  @ApiNotFoundResponse({ description: 'Campanha não encontrada nesta ONG' })
  @Get(':id')
  findOneCampaign(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.campaignsService.findOneCampaign(tenant.id, id);
  }

  @ApiOperation({ summary: 'Atualizar campanha' })
  @ApiBadRequestResponse({ description: 'Dados inválidos na validação' })
  @ApiNotFoundResponse({ description: 'Campanha não encontrada nesta ONG' })
  @Patch(':id')
  updateCampaign(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCampaignDto,
  ) {
    return this.campaignsService.updateCampaign(tenant.id, id, dto);
  }

  @ApiOperation({ summary: 'Remover campanha (somente ADMIN)' })
  @ApiNotFoundResponse({ description: 'Campanha não encontrada nesta ONG' })
  @Delete(':id')
  @Roles(Role.ADMIN)
  removeCampaign(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.campaignsService.removeCampaign(tenant.id, id);
  }
}
