import { HttpException } from '@nestjs/common';
import { LoginThrottleService } from './login-throttle.service.js';

const WINDOW_MS = 15 * 60 * 1000;

describe('LoginThrottleService', () => {
  const key = 'tenant-1:a@ong.org';
  const start = 1_000_000;

  it('does not block below the failure limit', () => {
    const svc = new LoginThrottleService();
    for (let i = 0; i < 4; i += 1) {
      svc.registerFailure(key, start);
    }
    expect(() => svc.assertNotBlocked(key, start)).not.toThrow();
  });

  it('blocks with 429 after five failures', () => {
    const svc = new LoginThrottleService();
    for (let i = 0; i < 5; i += 1) {
      svc.registerFailure(key, start);
    }
    let status: number | undefined;
    try {
      svc.assertNotBlocked(key, start + 1000);
    } catch (error) {
      status = (error as HttpException).getStatus();
    }
    expect(status).toBe(429);
  });

  it('clears failures on success', () => {
    const svc = new LoginThrottleService();
    for (let i = 0; i < 5; i += 1) {
      svc.registerFailure(key, start);
    }
    svc.registerSuccess(key);
    expect(() => svc.assertNotBlocked(key, start)).not.toThrow();
  });

  it('unblocks after the window expires', () => {
    const svc = new LoginThrottleService();
    for (let i = 0; i < 5; i += 1) {
      svc.registerFailure(key, start);
    }
    expect(() =>
      svc.assertNotBlocked(key, start + WINDOW_MS),
    ).not.toThrow();
  });

  it('keeps keys independent', () => {
    const svc = new LoginThrottleService();
    for (let i = 0; i < 5; i += 1) {
      svc.registerFailure(key, start);
    }
    expect(() =>
      svc.assertNotBlocked('tenant-1:outra@ong.org', start),
    ).not.toThrow();
  });
});
