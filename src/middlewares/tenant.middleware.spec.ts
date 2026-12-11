import {
  extractTenantSlug,
  isTenantExempt,
} from './tenant.middleware.js';

describe('extractTenantSlug', () => {
  it('uses the first host label as slug', () => {
    expect(extractTenantSlug('ong1.example.com')).toBe('ong1');
  });

  it('uses a local subdomain label', () => {
    expect(extractTenantSlug('ong1.localhost')).toBe('ong1');
  });

  it('returns null on local hosts', () => {
    expect(extractTenantSlug('localhost')).toBeNull();
    expect(extractTenantSlug('127.0.0.1')).toBeNull();
    expect(extractTenantSlug('::1')).toBeNull();
  });

  it('returns null for the www label', () => {
    expect(extractTenantSlug('www.example.com')).toBeNull();
  });

  it('returns null when there is no host', () => {
    expect(extractTenantSlug(undefined)).toBeNull();
    expect(extractTenantSlug('')).toBeNull();
  });
});

describe('isTenantExempt', () => {
  it('exempts the root route', () => {
    expect(isTenantExempt('GET', '/api')).toBe(true);
  });

  it('exempts tenant creation', () => {
    expect(isTenantExempt('POST', '/api/tenant')).toBe(true);
  });

  it('exempts the Swagger UI, JSON and download routes', () => {
    expect(isTenantExempt('GET', '/api/docs')).toBe(true);
    expect(isTenantExempt('GET', '/api/docs/')).toBe(true);
    expect(isTenantExempt('GET', '/api/docs-json')).toBe(true);
    expect(isTenantExempt('GET', '/api/docs-yaml')).toBe(true);
    expect(isTenantExempt('GET', '/api/docs/download')).toBe(true);
  });

  it('does not exempt other routes', () => {
    expect(isTenantExempt('GET', '/api/tenant')).toBe(false);
    expect(isTenantExempt('POST', '/api/auth/login')).toBe(false);
    expect(isTenantExempt('GET', '/api/documentos')).toBe(false);
  });
});
