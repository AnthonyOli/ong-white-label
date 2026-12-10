import {
  extractTenantSlug,
  isTenantExempt,
} from './tenant.middleware.js';

describe('extractTenantSlug', () => {
  it('uses the first host label as slug', () => {
    expect(extractTenantSlug('ong1.example.com', undefined, undefined, undefined)).toBe('ong1');
  });

  it('falls back to the x-tenant-slug header on localhost', () => {
    expect(extractTenantSlug('localhost', 'ong2', undefined, undefined)).toBe('ong2');
  });

  it('falls back to the tenant query param on localhost', () => {
    expect(extractTenantSlug('localhost', undefined, 'ong3', undefined)).toBe('ong3');
  });

  it('falls back to DEFAULT_TENANT_SLUG on 127.0.0.1', () => {
    expect(extractTenantSlug('127.0.0.1', undefined, undefined, 'ong4')).toBe('ong4');
  });

  it('ignores the www label and uses the header', () => {
    expect(extractTenantSlug('www.example.com', 'ong5', undefined, undefined)).toBe('ong5');
  });

  it('returns null when nothing resolves a slug', () => {
    expect(extractTenantSlug('localhost', undefined, undefined, undefined)).toBeNull();
  });
});

describe('isTenantExempt', () => {
  it('exempts the root route', () => {
    expect(isTenantExempt('GET', '/')).toBe(true);
  });

  it('exempts tenant creation', () => {
    expect(isTenantExempt('POST', '/tenant')).toBe(true);
  });

  it('exempts the Swagger UI, JSON and download routes', () => {
    expect(isTenantExempt('GET', '/api/docs')).toBe(true);
    expect(isTenantExempt('GET', '/api/docs/')).toBe(true);
    expect(isTenantExempt('GET', '/api/docs-json')).toBe(true);
    expect(isTenantExempt('GET', '/api/docs-yaml')).toBe(true);
    expect(isTenantExempt('GET', '/api/docs/download')).toBe(true);
  });

  it('does not exempt other routes', () => {
    expect(isTenantExempt('GET', '/tenant')).toBe(false);
    expect(isTenantExempt('POST', '/auth/login')).toBe(false);
    expect(isTenantExempt('GET', '/api/documentos')).toBe(false);
  });
});
