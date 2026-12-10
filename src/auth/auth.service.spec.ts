import { UnauthorizedException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Role } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';
import { PasswordService } from './password.service.js';
import { TokenService } from './token.service.js';
import { jest } from '@jest/globals';

describe('AuthService', () => {
  let service: AuthService;
  const passwords = new PasswordService();
  const prismaMock = {
    user: {
      create: jest.fn(),
      findFirst: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        PasswordService,
        TokenService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('register hashes the password and defaults the role to MEMBER', async () => {
    prismaMock.user.create.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
      id: 'user-1',
      ...data,
    }));

    const result = await service.register('tenant-1', {
      email: 'a@ong.org',
      password: 'senha123',
      cpf: '12345678901',
    });

    const created = prismaMock.user.create.mock.calls[0][0].data;
    expect(created.password).toMatch(/^scrypt\$/);
    expect(created.role).toBe(Role.MEMBER);
    expect(result.accessToken).toBeTruthy();
    expect(result.user).not.toHaveProperty('password');
  });

  it('login returns a token for valid credentials in the same tenant', async () => {
    prismaMock.user.findFirst.mockResolvedValue({
      id: 'user-1',
      email: 'a@ong.org',
      name: null,
      role: Role.ADMIN,
      tenantId: 'tenant-1',
      active: true,
      password: passwords.hash('senha123'),
    });

    const result = await service.login('tenant-1', {
      email: 'a@ong.org',
      password: 'senha123',
    });

    expect(result.accessToken).toBeTruthy();
    expect(prismaMock.user.findFirst).toHaveBeenCalledWith({
      where: { tenantId: 'tenant-1', email: 'a@ong.org' },
    });
  });

  it('login rejects a wrong password', async () => {
    prismaMock.user.findFirst.mockResolvedValue({
      id: 'user-1',
      email: 'a@ong.org',
      name: null,
      role: Role.MEMBER,
      tenantId: 'tenant-1',
      active: true,
      password: passwords.hash('senha123'),
    });

    await expect(
      service.login('tenant-1', {
        email: 'a@ong.org',
        password: 'senha-errada',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
