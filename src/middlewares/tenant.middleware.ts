import {
  Injectable,
  NestMiddleware,
  NotFoundException,
} from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import type { TenantRequest } from '../common/types/request.types.js';
import { TenantService } from '../tenant/tenant.service.js';

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

/**
 * Extrai o slug do tenant apenas do subdomínio do host (primeiro rótulo).
 *
 * Hosts locais e o rótulo `www` não resolvem tenant. Em desenvolvimento,
 * acesse a API por `<slug>.localhost` (entrada em `/etc/hosts` ou
 * `curl --resolve`), nunca por `localhost` puro.
 */
export function extractTenantSlug(
  hostname: string | undefined,
): string | null {
  const host = (hostname ?? '').toLowerCase();
  if (!host || LOCAL_HOSTNAMES.has(host)) {
    return null;
  }
  const firstLabel = host.split('.')[0];
  if (!firstLabel || firstLabel === 'www' || firstLabel === 'localhost') {
    return null;
  }
  return firstLabel;
}

export function isTenantExempt(method: string, path: string): boolean {
  if (method === 'GET' && path === '/api') {
    return true;
  }
  if (method === 'POST' && path === '/api/tenant') {
    return true;
  }
  // UI (/api/docs), JSON (/api/docs-json, /api/docs-yaml) e download
  // (/api/docs/download) não dependem de tenant.
  if (
    path === '/api/docs' ||
    path.startsWith('/api/docs/') ||
    path.startsWith('/api/docs-')
  ) {
    return true;
  }
  return false;
}

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private readonly tenants: TenantService) {}

  async use(
    req: Request,
    _res: Response,
    next: NextFunction,
  ): Promise<void> {
    // req.path chega stripado ('/') no mount wildcard do Express 5;
    // originalUrl preserva o caminho completo para a isenção.
    const path = req.originalUrl.split('?')[0] ?? req.path;
    if (isTenantExempt(req.method, path)) {
      next();
      return;
    }
    const slug = extractTenantSlug(req.hostname);
    const tenant = slug ? await this.tenants.findBySlug(slug) : null;
    if (!tenant) {
      throw new NotFoundException('Tenant não encontrado');
    }
    const tenantRequest = req as TenantRequest;
    tenantRequest.tenant = tenant;
    tenantRequest.tenantId = tenant.id;
    tenantRequest.tenantSlug = tenant.slug;
    next();
  }
}
