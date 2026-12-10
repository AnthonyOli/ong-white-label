import { readFileSync } from 'node:fs';
import {
  createOpenApiConfig,
  isSwaggerEnabled,
  SWAGGER_TAGS,
} from './swagger.js';

const pkg = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as { name: string; version: string };

describe('createOpenApiConfig', () => {
  it('usa título e versão do package.json', () => {
    const config = createOpenApiConfig();
    expect(config.info.title).toBe(pkg.name);
    expect(config.info.version).toBe(pkg.version);
    expect(config.info.description).toContain('x-tenant-slug');
  });

  it('registra o scheme bearer JWT esperado pelo AuthGuard', () => {
    const config = createOpenApiConfig();
    expect(config.components?.securitySchemes?.['bearer']).toMatchObject({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      name: 'Authorization',
      in: 'header',
    });
  });

  it('registra as tags de todos os módulos', () => {
    const config = createOpenApiConfig();
    const tags = (config.tags ?? []).map((tag) => tag.name);
    expect(tags).toEqual([...SWAGGER_TAGS]);
    expect(tags).toContain('animals');
    expect(tags).toContain('public');
  });
});

describe('isSwaggerEnabled', () => {
  it('fica aberto fora de produção por padrão', () => {
    expect(isSwaggerEnabled({})).toBe(true);
    expect(isSwaggerEnabled({ NODE_ENV: 'development' })).toBe(true);
  });

  it('desliga em produção por padrão', () => {
    expect(isSwaggerEnabled({ NODE_ENV: 'production' })).toBe(false);
  });

  it('SWAGGER_ENABLED prevalece sobre o NODE_ENV', () => {
    expect(
      isSwaggerEnabled({ NODE_ENV: 'production', SWAGGER_ENABLED: 'true' }),
    ).toBe(true);
    expect(
      isSwaggerEnabled({ NODE_ENV: 'development', SWAGGER_ENABLED: 'false' }),
    ).toBe(false);
  });
});
