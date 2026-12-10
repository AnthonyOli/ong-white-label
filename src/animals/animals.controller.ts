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
import { AnimalsService } from './animals.service.js';
import { CreateAnimalDto } from './dto/create-animal.dto.js';
import { ListAnimalsQueryDto } from './dto/list-animals-query.dto.js';
import { UpdateAnimalDto } from './dto/update-animal.dto.js';

@Controller('animals')
@UseGuards(AuthGuard, RolesGuard)
export class AnimalsController {
  constructor(private readonly animalsService: AnimalsService) {}

  @Post()
  create(@CurrentTenant() tenant: Tenant, @Body() dto: CreateAnimalDto) {
    return this.animalsService.create(tenant.id, dto);
  }

  @Get('dashboard')
  dashboard(@CurrentTenant() tenant: Tenant) {
    return this.animalsService.getDashboard(tenant.id);
  }

  @Get()
  findAll(
    @CurrentTenant() tenant: Tenant,
    @Query() query: ListAnimalsQueryDto,
  ) {
    return this.animalsService.findAll(tenant.id, query);
  }

  @Get(':id')
  findOne(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.animalsService.findOne(tenant.id, id);
  }

  @Patch(':id')
  update(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAnimalDto,
  ) {
    return this.animalsService.update(tenant.id, id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.animalsService.remove(tenant.id, id);
  }
}
