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
import { AnimalsService } from './animals.service.js';
import { CreateAnimalDto } from './dto/create-animal.dto.js';
import { ListAnimalsQueryDto } from './dto/list-animals-query.dto.js';
import { UpdateAnimalDto } from './dto/update-animal.dto.js';

@ApiTags('animals')
@ApiBearerAuth()
@TenantSwagger()
@ApiUnauthorizedResponse({ description: 'Token de acesso ausente ou inválido' })
@ApiForbiddenResponse({
  description: 'Acesso restrito aos papéis exigidos para esta operação',
})
@Controller('animals')
@UseGuards(AuthGuard, RolesGuard)
export class AnimalsController {
  constructor(private readonly animalsService: AnimalsService) {}

  @ApiOperation({ summary: 'Criar animal' })
  @ApiBadRequestResponse({ description: 'Dados inválidos na validação' })
  @Post()
  create(@CurrentTenant() tenant: Tenant, @Body() dto: CreateAnimalDto) {
    return this.animalsService.create(tenant.id, dto);
  }

  @ApiOperation({ summary: 'Painel com contagens por status e espécie' })
  @Get('dashboard')
  dashboard(@CurrentTenant() tenant: Tenant) {
    return this.animalsService.getDashboard(tenant.id);
  }

  @ApiOperation({ summary: 'Listar animais da ONG' })
  @ApiBadRequestResponse({ description: 'Parâmetros de consulta inválidos' })
  @Get()
  findAll(
    @CurrentTenant() tenant: Tenant,
    @Query() query: ListAnimalsQueryDto,
  ) {
    return this.animalsService.findAll(tenant.id, query);
  }

  @ApiOperation({ summary: 'Buscar animal por ID' })
  @ApiNotFoundResponse({ description: 'Animal não encontrado nesta ONG' })
  @Get(':id')
  findOne(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.animalsService.findOne(tenant.id, id);
  }

  @ApiOperation({ summary: 'Atualizar animal' })
  @ApiBadRequestResponse({ description: 'Dados inválidos na validação' })
  @ApiNotFoundResponse({ description: 'Animal não encontrado nesta ONG' })
  @Patch(':id')
  update(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAnimalDto,
  ) {
    return this.animalsService.update(tenant.id, id, dto);
  }

  @ApiOperation({ summary: 'Remover animal (somente ADMIN)' })
  @ApiNotFoundResponse({ description: 'Animal não encontrado nesta ONG' })
  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.animalsService.remove(tenant.id, id);
  }
}
