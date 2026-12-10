import { HttpException, HttpStatus, Injectable } from '@nestjs/common';

const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;

type Attempt = { failures: number; resetAt: number };

// shortcut: contagem em memória por instância, zerada no restart; migrar para
// store compartilhado (ex.: @nestjs/throttler) se houver múltiplas instâncias.
@Injectable()
export class LoginThrottleService {
  private readonly attempts = new Map<string, Attempt>();

  assertNotBlocked(key: string, now = Date.now()): void {
    const attempt = this.active(key, now);
    if (attempt && attempt.failures >= MAX_FAILURES) {
      throw new HttpException(
        'Muitas tentativas de login; tente novamente mais tarde',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  registerFailure(key: string, now = Date.now()): void {
    const attempt = this.active(key, now);
    if (attempt) {
      attempt.failures += 1;
      return;
    }
    this.attempts.set(key, { failures: 1, resetAt: now + WINDOW_MS });
  }

  registerSuccess(key: string): void {
    this.attempts.delete(key);
  }

  private active(key: string, now: number): Attempt | undefined {
    const attempt = this.attempts.get(key);
    if (!attempt) {
      return undefined;
    }
    if (now >= attempt.resetAt) {
      this.attempts.delete(key);
      return undefined;
    }
    return attempt;
  }
}
