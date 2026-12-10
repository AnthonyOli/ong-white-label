import type { Request } from 'express';
import type { Tenant } from '../../generated/prisma/client.js';
import type { Role } from '../../generated/prisma/enums.js';

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
  tenantId: string;
}

export interface TenantRequest extends Request {
  tenant?: Tenant;
  tenantId?: string;
  tenantSlug?: string;
  user?: AuthUser;
}
