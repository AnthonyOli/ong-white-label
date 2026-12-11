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

const ANIMAL_ID = '123e4567-e89b-12d3-a456-426614174000';

describe('Fotos do animal via S3 (e2e)', () => {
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

  it('presign exige autenticação (401 com tenant resolvido)', async () => {
    await request(app.getHttpServer())
      .post(`/api/animals/${ANIMAL_ID}/photos/presign`)
      .set('Host', 'ong1.localhost')
      .send({ contentType: 'image/jpeg' })
      .expect(401);
  });

  it('remoção exige autenticação (401 com tenant resolvido)', async () => {
    await request(app.getHttpServer())
      .delete(`/api/animals/${ANIMAL_ID}/photos`)
      .set('Host', 'ong1.localhost')
      .send({ key: 'ong1/animals/a/f.jpg' })
      .expect(401);
  });

  it('presign sem subdomínio responde 404 de tenant', async () => {
    await request(app.getHttpServer())
      .post(`/api/animals/${ANIMAL_ID}/photos/presign`)
      .set('Host', 'localhost')
      .send({ contentType: 'image/jpeg' })
      .expect(404)
      .expect((res) => {
        expect(res.body.message).toBe('Tenant não encontrado');
      });
  });
});
