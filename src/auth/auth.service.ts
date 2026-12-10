import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Role } from '../generated/prisma/enums.js';
import { isKnownPrismaError } from '../prisma/prisma-errors.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginThrottleService } from './login-throttle.service.js';
import { PasswordService } from './password.service.js';
import { TokenService } from './token.service.js';

type UserRecord = {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  tenantId: string;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordService,
    private readonly tokens: TokenService,
    private readonly throttle: LoginThrottleService,
  ) {}

  async register(tenantId: string, dto: RegisterDto) {
    try {
      const user = await this.prisma.user.create({
        data: {
          tenantId,
          email: dto.email,
          cpf: dto.cpf,
          name: dto.name,
          role: dto.role ?? Role.MEMBER,
          password: await this.passwords.hash(dto.password),
        },
      });
      return this.toAuthResponse(user);
    } catch (error) {
      if (
        isKnownPrismaError(error, 'P2002')
      ) {
        throw new ConflictException(
          'Já existe um usuário com este e-mail ou CPF nesta ONG',
        );
      }
      throw error;
    }
  }

  async login(tenantId: string, dto: LoginDto) {
    const throttleKey = `${tenantId}:${dto.email.toLowerCase()}`;
    this.throttle.assertNotBlocked(throttleKey);
    const user = await this.prisma.user.findFirst({
      where: { tenantId, email: dto.email },
    });
    if (
      !user ||
      !user.active ||
      !(await this.passwords.verify(dto.password, user.password))
    ) {
      this.throttle.registerFailure(throttleKey);
      throw new UnauthorizedException('Credenciais inválidas');
    }
    this.throttle.registerSuccess(throttleKey);
    if (this.passwords.needsRehash(user.password)) {
      try {
        await this.prisma.user.update({
          where: { id: user.id },
          data: { password: await this.passwords.hash(dto.password) },
        });
      } catch {
        // Rehash oportunístico: mantém o hash antigo para o próximo login.
      }
    }
    return this.toAuthResponse(user);
  }

  private toAuthResponse(user: UserRecord) {
    const accessToken = this.tokens.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
    });
    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        tenantId: user.tenantId,
      },
    };
  }
}
