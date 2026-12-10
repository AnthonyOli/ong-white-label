import { PasswordService } from './password.service.js';

describe('PasswordService', () => {
  const service = new PasswordService();

  it('hashes the password without storing it in plain text', () => {
    const hash = service.hash('senha123');
    expect(hash).not.toContain('senha123');
    expect(hash.startsWith('scrypt$')).toBe(true);
  });

  it('verifies a correct password', () => {
    const hash = service.hash('senha123');
    expect(service.verify('senha123', hash)).toBe(true);
  });

  it('rejects a wrong password', () => {
    const hash = service.hash('senha123');
    expect(service.verify('outra-senha', hash)).toBe(false);
  });

  it('rejects a malformed stored hash', () => {
    expect(service.verify('senha123', 'nao-e-um-hash')).toBe(false);
  });
});
