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
  ApiConflictResponse,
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
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('users')
@ApiBearerAuth()
@TenantSwagger()
@ApiUnauthorizedResponse({ description: 'Token de acesso ausente ou inválido' })
@ApiForbiddenResponse({
  description: 'Acesso restrito aos papéis exigidos para esta operação',
})
@Controller('users')
@UseGuards(AuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({ summary: 'Criar usuário da ONG (somente ADMIN)' })
  @ApiBadRequestResponse({ description: 'Dados inválidos na validação' })
  @ApiConflictResponse({
    description: 'E-mail ou CPF já cadastrado nesta ONG',
  })
  @Post()
  create(@CurrentTenant() tenant: Tenant, @Body() dto: CreateUserDto) {
    return this.usersService.create(tenant.id, dto);
  }

  @ApiOperation({ summary: 'Listar usuários da ONG (somente ADMIN)' })
  @Get()
  findAll(@CurrentTenant() tenant: Tenant) {
    return this.usersService.findAll(tenant.id);
  }

  @ApiOperation({ summary: 'Buscar usuário por ID (somente ADMIN)' })
  @ApiNotFoundResponse({ description: 'Usuário não encontrado nesta ONG' })
  @Get(':id')
  findOne(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.usersService.findOne(tenant.id, id);
  }

  @ApiOperation({ summary: 'Atualizar usuário (somente ADMIN)' })
  @ApiBadRequestResponse({ description: 'Dados inválidos na validação' })
  @ApiNotFoundResponse({ description: 'Usuário não encontrado nesta ONG' })
  @ApiConflictResponse({
    description: 'E-mail ou CPF já cadastrado nesta ONG',
  })
  @Patch(':id')
  update(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.usersService.update(tenant.id, id, dto);
  }

  @ApiOperation({ summary: 'Remover usuário (somente ADMIN)' })
  @ApiNotFoundResponse({ description: 'Usuário não encontrado nesta ONG' })
  @Delete(':id')
  remove(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.usersService.remove(tenant.id, id);
  }
}
