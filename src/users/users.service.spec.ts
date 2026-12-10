import {
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PasswordService } from '../auth/password.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UsersService } from './users.service.js';
import { jest } from '@jest/globals';

describe('UsersService', () => {
  let service: UsersService;
  const prismaMock = {
    user: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        PasswordService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('create hashes the password and scopes by tenant', async () => {
    prismaMock.user.create.mockImplementation(
      async ({ data }: { data: Record<string, unknown> }) => ({ id: 'user-1', ...data }),
    );

    await service.create('tenant-1', {
      email: 'a@ong.org',
      password: 'senha123',
      cpf: '12345678901',
    });

    const data = prismaMock.user.create.mock.calls[0][0].data;
    expect(data.tenantId).toBe('tenant-1');
    expect(data.password).toMatch(/^scrypt\$/);
  });

  it('create maps unique violations to ConflictException', async () => {
    prismaMock.user.create.mockRejectedValue(
      Object.assign(new Error('Unique constraint'), { code: 'P2002' }),
    );

    await expect(
      service.create('tenant-1', {
        email: 'a@ong.org',
        password: 'senha123',
        cpf: '12345678901',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('findAll never selects the password', async () => {
    prismaMock.user.findMany.mockResolvedValue([]);

    await service.findAll('tenant-1');

    const select = prismaMock.user.findMany.mock.calls[0][0].select;
    expect(select).not.toHaveProperty('password');
    expect(prismaMock.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { tenantId: 'tenant-1' } }),
    );
  });

  it('findOne throws NotFound outside the tenant scope', async () => {
    prismaMock.user.findFirst.mockResolvedValue(null);

    await expect(service.findOne('tenant-1', 'user-1')).rejects.toThrow(
      NotFoundException,
    );
  });
});
