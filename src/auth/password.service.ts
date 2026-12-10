import { Injectable } from '@nestjs/common';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const SALT_BYTES = 16;
const KEY_LENGTH = 64;

@Injectable()
export class PasswordService {
  hash(password: string): string {
    const salt = randomBytes(SALT_BYTES).toString('hex');
    const derived = scryptSync(password, salt, KEY_LENGTH).toString('hex');
    return `scrypt$${salt}$${derived}`;
  }

  verify(password: string, stored: string): boolean {
    const [scheme, salt, expected] = stored.split('$');
    if (scheme !== 'scrypt' || !salt || !expected) {
      return false;
    }
    const derived = scryptSync(password, salt, KEY_LENGTH);
    const expectedBuffer = Buffer.from(expected, 'hex');
    if (derived.length !== expectedBuffer.length) {
      return false;
    }
    return timingSafeEqual(derived, expectedBuffer);
  }
}
