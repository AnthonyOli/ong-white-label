import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Role } from '../generated/prisma/enums.js';

export interface TokenPayload {
  sub: string;
  email: string;
  role: Role;
  tenantId: string;
  exp: number;
}

export interface SignTokenInput {
  sub: string;
  email: string;
  role: Role;
  tenantId: string;
}

const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;

function base64Url(input: string): string {
  return Buffer.from(input).toString('base64url');
}

@Injectable()
export class TokenService {
  private readonly secret =
    process.env.JWT_SECRET ?? 'ong-white-label-dev-only-secret';

  sign(input: SignTokenInput): string {
    const header = base64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload: TokenPayload = {
      ...input,
      exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
    };
    const body = `${header}.${base64Url(JSON.stringify(payload))}`;
    return `${body}.${this.signature(body)}`;
  }

  verify(token: string): TokenPayload {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new UnauthorizedException('Token inválido');
    }
    const [header, payloadPart, signature] = parts;
    const expected = this.signature(`${header}.${payloadPart}`);
    const givenBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);
    if (
      givenBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(givenBuffer, expectedBuffer)
    ) {
      throw new UnauthorizedException('Token inválido');
    }
    let payload: TokenPayload;
    try {
      payload = JSON.parse(
        Buffer.from(payloadPart, 'base64url').toString('utf8'),
      ) as TokenPayload;
    } catch {
      throw new UnauthorizedException('Token inválido');
    }
    if (
      typeof payload.exp !== 'number' ||
      payload.exp <= Math.floor(Date.now() / 1000)
    ) {
      throw new UnauthorizedException('Token expirado');
    }
    return payload;
  }

  private signature(body: string): string {
    return createHmac('sha256', this.secret).update(body).digest('base64url');
  }
}
