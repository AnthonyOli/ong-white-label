import { Body, Controller, Post, Req } from '@nestjs/common';
import type { TenantRequest } from '../common/types/request.types.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Req() req: TenantRequest, @Body() dto: RegisterDto) {
    return this.authService.register(req.tenantId as string, dto);
  }

  @Post('login')
  login(@Req() req: TenantRequest, @Body() dto: LoginDto) {
    return this.authService.login(req.tenantId as string, dto);
  }
}
