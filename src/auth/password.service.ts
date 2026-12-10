import { Injectable } from '@nestjs/common';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const SALT_BYTES = 16;
const KEY_LENGTH = 64;
const MAXMEM = 256 * 1024 * 1024;

// Mínimo recomendado pelo OWASP para scrypt em login interativo.
const CURRENT_PARAMS = { N: 131072, r: 8, p: 1 } as const;
// Padrões antigos do Node, usados nos hashes já gravados sem parâmetros.
const LEGACY_PARAMS = { N: 16384, r: 8, p: 1 } as const;

type ScryptParams = { N: number; r: number; p: number };

function scryptAsync(
  password: string,
  salt: string,
  params: ScryptParams,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password,
      salt,
      KEY_LENGTH,
      { ...params, maxmem: MAXMEM },
      (error, derivedKey) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(derivedKey);
      },
    );
  });
}

// Aceita o formato atual com parâmetros e o legado `scrypt$<salt>$<hash>`.
function parseStored(
  stored: string,
): { params: ScryptParams; salt: string; hash: string } | null {
  const parts = stored.split('$');
  if (parts[0] !== 'scrypt') {
    return null;
  }
  if (parts.length === 3) {
    const [, salt, hash] = parts;
    return salt && hash ? { params: LEGACY_PARAMS, salt, hash } : null;
  }
  if (parts.length === 6) {
    const [, n, r, p, salt, hash] = parts;
    const params: ScryptParams = {
      N: Number(n),
      r: Number(r),
      p: Number(p),
    };
    if (!salt || !hash) {
      return null;
    }
    if (!Number.isInteger(params.N) || params.N < 2 || params.N > 2 ** 20) {
      return null;
    }
    if (!Number.isInteger(params.r) || params.r < 1 || params.r > 64) {
      return null;
    }
    if (!Number.isInteger(params.p) || params.p < 1 || params.p > 64) {
      return null;
    }
    return { params, salt, hash };
  }
  return null;
}

@Injectable()
export class PasswordService {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(SALT_BYTES).toString('hex');
    const derived = await scryptAsync(password, salt, CURRENT_PARAMS);
    const { N, r, p } = CURRENT_PARAMS;
    return `scrypt$${N}$${r}$${p}$${salt}$${derived.toString('hex')}`;
  }

  async verify(password: string, stored: string): Promise<boolean> {
    const parsed = parseStored(stored);
    if (!parsed) {
      return false;
    }
    try {
      const derived = await scryptAsync(password, parsed.salt, parsed.params);
      const expected = Buffer.from(parsed.hash, 'hex');
      if (derived.length !== expected.length) {
        return false;
      }
      return timingSafeEqual(derived, expected);
    } catch {
      return false;
    }
  }

  needsRehash(stored: string): boolean {
    const parsed = parseStored(stored);
    if (!parsed) {
      return true;
    }
    const { N, r, p } = parsed.params;
    return (
      N !== CURRENT_PARAMS.N ||
      r !== CURRENT_PARAMS.r ||
      p !== CURRENT_PARAMS.p
    );
  }
}
