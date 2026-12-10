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
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentTenant } from '../common/decorators/current-tenant.decorator.js';
import { TenantSwagger } from '../common/decorators/tenant-swagger.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import type { Tenant } from '../generated/prisma/client.js';
import { AdoptionsService } from './adoptions.service.js';
import { ListAdoptionRequestsQueryDto } from './dto/list-adoption-requests-query.dto.js';
import { UpdateAdoptionStatusDto } from './dto/update-adoption-status.dto.js';

@ApiTags('adoption-requests')
@ApiBearerAuth()
@TenantSwagger()
@ApiUnauthorizedResponse({ description: 'Token de acesso ausente ou inválido' })
@ApiForbiddenResponse({
  description: 'Acesso restrito aos papéis exigidos para esta operação',
})
@Controller('adoption-requests')
@UseGuards(AuthGuard, RolesGuard)
export class AdoptionsController {
  constructor(private readonly adoptionsService: AdoptionsService) {}

  @ApiOperation({ summary: 'Listar pedidos de adoção da ONG' })
  @ApiBadRequestResponse({ description: 'Parâmetros de consulta inválidos' })
  @Get()
  findAll(
    @CurrentTenant() tenant: Tenant,
    @Query() query: ListAdoptionRequestsQueryDto,
  ) {
    return this.adoptionsService.findAll(tenant.id, query);
  }

  @ApiOperation({ summary: 'Buscar pedido de adoção por ID' })
  @ApiNotFoundResponse({
    description: 'Pedido de adoção não encontrado nesta ONG',
  })
  @Get(':id')
  findOne(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.adoptionsService.findOne(tenant.id, id);
  }

  @ApiOperation({ summary: 'Aprovar ou rejeitar pedido de adoção' })
  @ApiBadRequestResponse({ description: 'Dados inválidos na validação' })
  @ApiNotFoundResponse({
    description: 'Pedido de adoção não encontrado nesta ONG',
  })
  @ApiConflictResponse({
    description: 'Pedido já decidido anteriormente',
  })
  @Patch(':id/status')
  decide(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAdoptionStatusDto,
  ) {
    return this.adoptionsService.decide(tenant.id, id, dto);
  }
}
