import { Body, Controller, Post, Req } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { TenantSwagger } from '../common/decorators/tenant-swagger.decorator.js';
import type { TenantRequest } from '../common/types/request.types.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@ApiTags('auth')
@TenantSwagger()
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: 'Registrar usuário na ONG' })
  @ApiBadRequestResponse({ description: 'Dados inválidos na validação' })
  @ApiConflictResponse({
    description: 'E-mail ou CPF já cadastrado nesta ONG',
  })
  @Post('register')
  register(@Req() req: TenantRequest, @Body() dto: RegisterDto) {
    return this.authService.register(req.tenantId as string, dto);
  }

  @ApiOperation({ summary: 'Entrar na ONG e obter o token JWT' })
  @ApiBadRequestResponse({ description: 'Dados inválidos na validação' })
  @ApiUnauthorizedResponse({ description: 'Credenciais inválidas' })
  @Post('login')
  login(@Req() req: TenantRequest, @Body() dto: LoginDto) {
    return this.authService.login(req.tenantId as string, dto);
  }
}
