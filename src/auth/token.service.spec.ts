import { Role } from '../generated/prisma/enums.js';
import { TokenService } from './token.service.js';
import { jest } from '@jest/globals';

describe('TokenService', () => {
  const service = new TokenService();

  it('signs and verifies a token round trip', () => {
    const token = service.sign({
      sub: 'user-1',
      email: 'a@ong.org',
      role: Role.ADMIN,
      tenantId: 'tenant-1',
    });

    const payload = service.verify(token);

    expect(payload.sub).toBe('user-1');
    expect(payload.tenantId).toBe('tenant-1');
    expect(payload.role).toBe(Role.ADMIN);
  });

  it('rejects a tampered token', () => {
    const token = service.sign({
      sub: 'user-1',
      email: 'a@ong.org',
      role: Role.MEMBER,
      tenantId: 'tenant-1',
    });
    const [header, , signature] = token.split('.');
    const forgedPayload = Buffer.from(
      JSON.stringify({
        sub: 'user-2',
        email: 'a@ong.org',
        role: Role.ADMIN,
        tenantId: 'tenant-1',
        exp: Math.floor(Date.now() / 1000) + 999999,
      }),
    ).toString('base64url');

    expect(() =>
      service.verify(`${header}.${forgedPayload}.${signature}`),
    ).toThrow('Token inválido');
  });

  it('rejects an expired token', () => {
    jest.useFakeTimers();
    try {
      const token = service.sign({
        sub: 'user-1',
        email: 'a@ong.org',
        role: Role.MEMBER,
        tenantId: 'tenant-1',
      });
      jest.setSystemTime(Date.now() + 8 * 24 * 60 * 60 * 1000);

      expect(() => service.verify(token)).toThrow('Token expirado');
    } finally {
      jest.useRealTimers();
    }
  });
});
