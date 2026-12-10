import { randomBytes, scryptSync } from 'node:crypto';
import { PasswordService } from './password.service.js';

// Formato antigo: `scrypt$<salt>$<hash>` com os padrões do Node à época.
function legacyHash(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

describe('PasswordService', () => {
  const service = new PasswordService();

  it('hashes with explicit scrypt parameters and no plain text', async () => {
    const hash = await service.hash('senha123');
    expect(hash).not.toContain('senha123');
    expect(hash.startsWith('scrypt$131072$8$1$')).toBe(true);
  });

  it('verifies a correct password', async () => {
    const hash = await service.hash('senha123');
    expect(await service.verify('senha123', hash)).toBe(true);
  });

  it('rejects a wrong password', async () => {
    const hash = await service.hash('senha123');
    expect(await service.verify('outra-senha', hash)).toBe(false);
  });

  it('rejects a malformed stored hash', async () => {
    expect(await service.verify('senha123', 'nao-e-um-hash')).toBe(false);
  });

  it('still verifies hashes stored in the legacy format', async () => {
    expect(await service.verify('senha123', legacyHash('senha123'))).toBe(
      true,
    );
  });

  it('flags legacy and outdated hashes for rehash', async () => {
    expect(service.needsRehash(legacyHash('senha123'))).toBe(true);
    const current = await service.hash('senha123');
    expect(service.needsRehash(current)).toBe(false);
  });
});
