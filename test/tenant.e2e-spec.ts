import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

const tenant = {
  id: 'tenant-1',
  slug: 'ong1',
  name: 'ONG Um',
  description: null,
  whatsapp: null,
  email: null,
  pixKey: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('TenantMiddleware por subdomínio (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        $connect: jest.fn().mockResolvedValue(undefined),
        $disconnect: jest.fn().mockResolvedValue(undefined),
        tenant: {
          findUnique: jest.fn(
            async ({ where }: { where: { slug: string } }) =>
              where.slug === 'ong1' ? tenant : null,
          ),
          findMany: jest.fn().mockResolvedValue([]),
          create: jest.fn().mockResolvedValue(tenant),
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('resolve o tenant pelo subdomínio (passa do middleware e cai no guard)', async () => {
    await request(app.getHttpServer())
      .get('/api/animals')
      .set('Host', 'ong1.localhost')
      .expect(401);
  });

  it('ignora header e query: sem subdomínio responde 404', async () => {
    await request(app.getHttpServer())
      .get('/api/animals')
      .set('Host', 'localhost')
      .set('x-tenant-slug', 'ong1')
      .expect(404)
      .expect((res) => {
        expect(res.body.message).toBe('Tenant não encontrado');
      });
    await request(app.getHttpServer())
      .get('/api/animals?tenant=ong1')
      .set('Host', 'localhost')
      .expect(404);
  });

  it('responde 404 para subdomínio sem tenant', async () => {
    await request(app.getHttpServer())
      .get('/api/animals')
      .set('Host', 'ong-inexistente.localhost')
      .expect(404);
  });

  it('rotas isentas seguem sem tenant', async () => {
    await request(app.getHttpServer())
      .get('/api')
      .set('Host', 'localhost')
      .expect(200)
      .expect('Hello World!');
    await request(app.getHttpServer())
      .post('/api/tenant')
      .set('Host', 'localhost')
      .send({})
      .expect(201);
  });
});
