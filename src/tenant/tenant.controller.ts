import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { TenantSwagger } from '../common/decorators/tenant-swagger.decorator.js';
import { CreateTenantDto } from './dto/create-tenant.dto.js';
import { UpdateTenantDto } from './dto/update-tenant.dto.js';
import { TenantService } from './tenant.service.js';

@ApiTags('tenant')
@TenantSwagger()
@Controller('tenant')
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @ApiOperation({ summary: 'Criar ONG' })
  @ApiBadRequestResponse({ description: 'Dados inválidos na validação' })
  @ApiConflictResponse({ description: 'Já existe uma ONG com este slug' })
  @Post()
  create(@Body() dto: CreateTenantDto) {
    return this.tenantService.create(dto);
  }

  @ApiOperation({ summary: 'Listar todas as ONGs' })
  @Get()
  findAll() {
    return this.tenantService.findAll();
  }

  @ApiOperation({ summary: 'Buscar ONG por ID' })
  @ApiNotFoundResponse({ description: 'Tenant não encontrado' })
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.tenantService.findOne(id);
  }

  @ApiOperation({ summary: 'Atualizar ONG' })
  @ApiBadRequestResponse({ description: 'Dados inválidos na validação' })
  @ApiNotFoundResponse({ description: 'Tenant não encontrado' })
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTenantDto,
  ) {
    return this.tenantService.update(id, dto);
  }

  @ApiOperation({ summary: 'Remover ONG' })
  @ApiNotFoundResponse({ description: 'Tenant não encontrado' })
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.tenantService.remove(id);
  }
}
