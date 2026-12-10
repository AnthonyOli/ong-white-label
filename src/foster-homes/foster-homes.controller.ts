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
import { CreateFosterHomeDto } from './dto/create-foster-home.dto.js';
import { UpdateFosterHomeDto } from './dto/update-foster-home.dto.js';
import { FosterHomesService } from './foster-homes.service.js';

@ApiTags('foster-homes')
@ApiBearerAuth()
@TenantSwagger()
@ApiUnauthorizedResponse({ description: 'Token de acesso ausente ou inválido' })
@ApiForbiddenResponse({
  description: 'Acesso restrito aos papéis exigidos para esta operação',
})
@Controller('foster-homes')
@UseGuards(AuthGuard, RolesGuard)
export class FosterHomesController {
  constructor(private readonly fosterHomesService: FosterHomesService) {}

  @ApiOperation({ summary: 'Criar lar temporário' })
  @ApiBadRequestResponse({ description: 'Dados inválidos na validação' })
  @Post()
  create(@CurrentTenant() tenant: Tenant, @Body() dto: CreateFosterHomeDto) {
    return this.fosterHomesService.create(tenant.id, dto);
  }

  @ApiOperation({ summary: 'Listar lares temporários da ONG' })
  @Get()
  findAll(@CurrentTenant() tenant: Tenant) {
    return this.fosterHomesService.findAll(tenant.id);
  }

  @ApiOperation({ summary: 'Buscar lar temporário por ID' })
  @ApiNotFoundResponse({
    description: 'Lar temporário não encontrado nesta ONG',
  })
  @Get(':id')
  findOne(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.fosterHomesService.findOne(tenant.id, id);
  }

  @ApiOperation({ summary: 'Atualizar lar temporário' })
  @ApiBadRequestResponse({ description: 'Dados inválidos na validação' })
  @ApiNotFoundResponse({
    description: 'Lar temporário não encontrado nesta ONG',
  })
  @Patch(':id')
  update(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateFosterHomeDto,
  ) {
    return this.fosterHomesService.update(tenant.id, id, dto);
  }

  @ApiOperation({ summary: 'Remover lar temporário (somente ADMIN)' })
  @ApiNotFoundResponse({
    description: 'Lar temporário não encontrado nesta ONG',
  })
  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.fosterHomesService.remove(tenant.id, id);
  }
}
