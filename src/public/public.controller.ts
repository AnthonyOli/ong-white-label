import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentTenant } from '../common/decorators/current-tenant.decorator.js';
import { TenantSwagger } from '../common/decorators/tenant-swagger.decorator.js';
import type { Tenant } from '../generated/prisma/client.js';
import { CreateAdoptionRequestDto } from './dto/create-adoption-request.dto.js';
import { ListPublicAnimalsQueryDto } from './dto/list-public-animals-query.dto.js';
import { PublicService } from './public.service.js';

@ApiTags('public')
@TenantSwagger()
@ApiNotFoundResponse({ description: 'Tenant não encontrado' })
@Controller('public')
export class PublicController {
  constructor(private readonly publicService: PublicService) {}

  @ApiOperation({ summary: 'Perfil público da ONG' })
  @Get('profile')
  profile(@CurrentTenant() tenant: Tenant) {
    return this.publicService.getProfile(tenant);
  }

  @ApiOperation({ summary: 'Listar animais disponíveis para adoção' })
  @ApiBadRequestResponse({ description: 'Parâmetros de consulta inválidos' })
  @Get('animals')
  listAnimals(
    @CurrentTenant() tenant: Tenant,
    @Query() query: ListPublicAnimalsQueryDto,
  ) {
    return this.publicService.listAnimals(tenant.id, query);
  }

  @ApiOperation({ summary: 'Página pública de um animal' })
  @ApiNotFoundResponse({ description: 'Animal não encontrado' })
  @Get('animals/:id')
  getAnimal(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.publicService.getAnimal(tenant, id);
  }

  @ApiOperation({ summary: 'Mural público de apoiadores' })
  @Get('supporters')
  listSupporters(@CurrentTenant() tenant: Tenant) {
    return this.publicService.listSupporters(tenant.id);
  }

  @ApiOperation({ summary: 'Campanhas públicas da ONG' })
  @Get('campaigns')
  listPublicCampaigns(@CurrentTenant() tenant: Tenant) {
    return this.publicService.listPublicCampaigns(tenant);
  }

  @ApiOperation({ summary: 'Prestação de contas pública' })
  @Get('accountability')
  getPublicAccountability(@CurrentTenant() tenant: Tenant) {
    return this.publicService.getPublicAccountability(tenant);
  }

  @ApiOperation({ summary: 'Registrar interesse em adoção' })
  @ApiBadRequestResponse({ description: 'Dados inválidos na validação' })
  @ApiNotFoundResponse({ description: 'Animal não encontrado' })
  @Post('animals/:id/adoption-requests')
  createAdoptionRequest(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateAdoptionRequestDto,
  ) {
    return this.publicService.createAdoptionRequest(tenant.id, id, dto);
  }
}
