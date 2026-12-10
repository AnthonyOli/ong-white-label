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
import { CreateSponsorDto } from './dto/create-sponsor.dto.js';
import { UpdateSponsorDto } from './dto/update-sponsor.dto.js';
import { SponsorsService } from './sponsors.service.js';

@ApiTags('sponsors')
@ApiBearerAuth()
@TenantSwagger()
@ApiUnauthorizedResponse({ description: 'Token de acesso ausente ou inválido' })
@ApiForbiddenResponse({
  description: 'Acesso restrito aos papéis exigidos para esta operação',
})
@Controller('sponsors')
@UseGuards(AuthGuard, RolesGuard)
export class SponsorsController {
  constructor(private readonly sponsorsService: SponsorsService) {}

  @ApiOperation({ summary: 'Cadastrar patrocinador' })
  @ApiBadRequestResponse({ description: 'Dados inválidos na validação' })
  @Post()
  create(@CurrentTenant() tenant: Tenant, @Body() dto: CreateSponsorDto) {
    return this.sponsorsService.create(tenant.id, dto);
  }

  @ApiOperation({ summary: 'Listar patrocinadores da ONG' })
  @Get()
  findAll(@CurrentTenant() tenant: Tenant) {
    return this.sponsorsService.findAll(tenant.id);
  }

  @ApiOperation({ summary: 'Buscar patrocinador por ID' })
  @ApiNotFoundResponse({
    description: 'Patrocinador não encontrado nesta ONG',
  })
  @Get(':id')
  findOne(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.sponsorsService.findOne(tenant.id, id);
  }

  @ApiOperation({ summary: 'Atualizar patrocinador' })
  @ApiBadRequestResponse({ description: 'Dados inválidos na validação' })
  @ApiNotFoundResponse({
    description: 'Patrocinador não encontrado nesta ONG',
  })
  @Patch(':id')
  update(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSponsorDto,
  ) {
    return this.sponsorsService.update(tenant.id, id, dto);
  }

  @ApiOperation({ summary: 'Remover patrocinador (somente ADMIN)' })
  @ApiNotFoundResponse({
    description: 'Patrocinador não encontrado nesta ONG',
  })
  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.sponsorsService.remove(tenant.id, id);
  }
}
