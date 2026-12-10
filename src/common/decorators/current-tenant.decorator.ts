import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { TenantRequest } from '../types/request.types.js';

export const CurrentTenant = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) =>
    ctx.switchToHttp().getRequest<TenantRequest>().tenant,
);
