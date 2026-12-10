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
 * Extrai o slug do tenant da requisição.
 *
 * Ordem de resolução:
 * 1. Primeiro rótulo do host (subdomínio), ignorando hosts locais e `www`.
 * 2. Header `x-tenant-slug` (útil em desenvolvimento local).
 * 3. Query string `?tenant=<slug>` (útil no navegador em desenvolvimento).
 * 4. Variável de ambiente `DEFAULT_TENANT_SLUG`.
 */
export function extractTenantSlug(
  hostname: string | undefined,
  headerSlug: string | undefined,
  querySlug: string | undefined,
  defaultSlug: string | undefined,
): string | null {
  const host = (hostname ?? '').toLowerCase();
  if (host && !LOCAL_HOSTNAMES.has(host)) {
    const firstLabel = host.split('.')[0];
    if (firstLabel && firstLabel !== 'www' && firstLabel !== 'localhost') {
      return firstLabel;
    }
  }
  if (headerSlug) {
    return headerSlug.toLowerCase();
  }
  if (querySlug) {
    return querySlug.toLowerCase();
  }
  return defaultSlug ?? null;
}

export function isTenantExempt(method: string, path: string): boolean {
  if (method === 'GET' && path === '/') {
    return true;
  }
  if (method === 'POST' && path === '/tenant') {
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
    if (isTenantExempt(req.method, req.path)) {
      next();
      return;
    }
    const headerSlug = req.headers['x-tenant-slug'];
    const querySlug = req.query['tenant'];
    const slug = extractTenantSlug(
      req.hostname,
      typeof headerSlug === 'string' ? headerSlug : undefined,
      typeof querySlug === 'string' ? querySlug : undefined,
      process.env.DEFAULT_TENANT_SLUG,
    );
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
