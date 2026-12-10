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
import { CurrentTenant } from '../common/decorators/current-tenant.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import type { Tenant } from '../generated/prisma/client.js';
import { Role } from '../generated/prisma/enums.js';
import { CreateFosterHomeDto } from './dto/create-foster-home.dto.js';
import { UpdateFosterHomeDto } from './dto/update-foster-home.dto.js';
import { FosterHomesService } from './foster-homes.service.js';

@Controller('foster-homes')
@UseGuards(AuthGuard, RolesGuard)
export class FosterHomesController {
  constructor(private readonly fosterHomesService: FosterHomesService) {}

  @Post()
  create(@CurrentTenant() tenant: Tenant, @Body() dto: CreateFosterHomeDto) {
    return this.fosterHomesService.create(tenant.id, dto);
  }

  @Get()
  findAll(@CurrentTenant() tenant: Tenant) {
    return this.fosterHomesService.findAll(tenant.id);
  }

  @Get(':id')
  findOne(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.fosterHomesService.findOne(tenant.id, id);
  }

  @Patch(':id')
  update(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateFosterHomeDto,
  ) {
    return this.fosterHomesService.update(tenant.id, id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(
    @CurrentTenant() tenant: Tenant,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.fosterHomesService.remove(tenant.id, id);
  }
}
