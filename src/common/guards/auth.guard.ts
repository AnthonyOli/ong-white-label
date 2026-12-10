import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { TokenService } from '../../auth/token.service.js';
import type { TenantRequest } from '../types/request.types.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly tokenService: TokenService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<TenantRequest>();
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token de acesso ausente');
    }
    const payload = this.tokenService.verify(header.slice(7).trim());
    if (req.tenantId && payload.tenantId !== req.tenantId) {
      throw new UnauthorizedException(
        'Token não pertence a este tenant',
      );
    }
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      tenantId: payload.tenantId,
    };
    return true;
  }
}
