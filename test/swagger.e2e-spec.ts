import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';
import { setupSwagger } from './../src/swagger.js';

type OpenApiDoc = {
  openapi?: string;
  info?: { description?: string };
  paths?: Record<string, Record<string, {
    parameters?: Array<{ name: string; in: string }>;
    security?: Array<Record<string, unknown>>;
  }>>;
  components?: {
    securitySchemes?: Record<string, {
      type: string;
      scheme: string;
      bearerFormat?: string;
    }>;
    schemas?: Record<string, {
      properties?: Record<string, {
        enum?: string[];
        items?: { enum?: string[] };
        type?: string;
      }>;
    }>;
  };
};

describe('Swagger/OpenAPI (e2e)', () => {
  let app: INestApplication<App>;
  const previousEnv = process.env.SWAGGER_ENABLED;

  beforeAll(async () => {
    process.env.SWAGGER_ENABLED = 'true';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        $connect: jest.fn().mockResolvedValue(undefined),
        $disconnect: jest.fn().mockResolvedValue(undefined),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    setupSwagger(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    if (previousEnv === undefined) {
      delete process.env.SWAGGER_ENABLED;
    } else {
      process.env.SWAGGER_ENABLED = previousEnv;
    }
  });

  it('GET /api continua 200', () => {
    return request(app.getHttpServer())
      .get('/api')
      .expect(200)
      .expect('Hello World!');
  });

  it('UI em /api/docs responde 200 em HTML', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/docs')
      .expect(200);
    expect(res.headers['content-type']).toContain('text/html');
    expect(res.text).toContain('swagger');
  });

  it('GET /api/docs-json responde OpenAPI 3 com paths e bearer', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);
    const doc = res.body as OpenApiDoc;
    expect(doc.openapi).toMatch(/^3\./);
    expect(doc.paths?.['/api/animals']).toBeDefined();
    expect(doc.paths?.['/api/public/animals']).toBeDefined();
    expect(doc.components?.securitySchemes?.['bearer']).toMatchObject({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
    });
  });

  it('indica o subdomínio na descrição e não documenta header/query de tenant', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);
    const doc = res.body as OpenApiDoc;
    expect(doc.info?.description).toContain('subdomínio');
    const params = doc.paths?.['/api/animals']?.['get']?.parameters ?? [];
    const names = params.map((param) => param.name);
    expect(names).not.toContain('x-tenant-slug');
    expect(names).not.toContain('tenant');
  });

  it('schema de animal expõe enums e o update mantém as properties', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);
    const doc = res.body as OpenApiDoc;
    const create = doc.components?.schemas?.['CreateAnimalDto'];
    expect(create?.properties?.['specie']?.enum).toContain('DOG');
    expect(
      create?.properties?.['personality']?.items?.enum,
    ).toContain('FRIENDLY');
    const update = doc.components?.schemas?.['UpdateAnimalDto'];
    expect(update?.properties?.['description']).toBeDefined();
    expect(update?.properties?.['specie']?.enum).toContain('CAT');
    expect(update?.properties?.['photos']).toBeUndefined();
  });

  it('todos os updates herdam as properties do create', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);
    const doc = res.body as OpenApiDoc;
    const expected: Array<[string, string]> = [
      ['UpdateAnimalDto', 'description'],
      ['UpdateTenantDto', 'slug'],
      ['UpdateUserDto', 'email'],
      ['UpdateFosterHomeDto', 'name'],
      ['UpdateCampaignDto', 'title'],
      ['UpdateSponsorDto', 'name'],
    ];
    for (const [schema, property] of expected) {
      expect(doc.components?.schemas?.[schema]?.properties?.[property])
        .toBeDefined();
    }
  });

  it('download responde anexo JSON com path protegido e público, sem segredo', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/docs/download')
      .expect(200);
    expect(res.headers['content-type']).toContain('application/json');
    expect(res.headers['content-disposition']).toContain('attachment');
    expect(res.headers['content-disposition']).toContain(
      'ong-white-label.openapi.json',
    );
    const raw = res.text;
    const doc = JSON.parse(raw) as OpenApiDoc;
    expect(doc.openapi).toMatch(/^3\./);
    // Rota protegida (com bearer) e rota pública presentes no mesmo arquivo.
    expect(doc.paths?.['/api/animals']?.['post']?.security).toBeDefined();
    expect(doc.paths?.['/api/public/animals']?.['get']).toBeDefined();
    expect(
      doc.paths?.['/api/public/animals']?.['get']?.security,
    ).toBeUndefined();
    // Nenhum token real embutido no documento.
    expect(raw).not.toMatch(/eyJ[A-Za-z0-9_-]{10,}\./);
  });

  it('UI, JSON e download respondem sem tenant (sem o 404 do middleware)', async () => {
    await request(app.getHttpServer()).get('/api/docs').expect(200);
    await request(app.getHttpServer()).get('/api/docs-json').expect(200);
    await request(app.getHttpServer())
      .get('/api/docs/download')
      .expect(200);
  });
});

describe('Swagger desabilitado por ambiente (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    process.env.SWAGGER_ENABLED = 'false';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        $connect: jest.fn().mockResolvedValue(undefined),
        $disconnect: jest.fn().mockResolvedValue(undefined),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    setupSwagger(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    delete process.env.SWAGGER_ENABLED;
  });

  it('GET /api continua 200', () => {
    return request(app.getHttpServer())
      .get('/api')
      .expect(200)
      .expect('Hello World!');
  });

  it('UI, JSON e download respondem 404', async () => {
    await request(app.getHttpServer()).get('/api/docs').expect(404);
    await request(app.getHttpServer()).get('/api/docs-json').expect(404);
    await request(app.getHttpServer())
      .get('/api/docs/download')
      .expect(404);
  });
});
