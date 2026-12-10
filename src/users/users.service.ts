import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PasswordService } from '../auth/password.service.js';
import type { Prisma } from '../generated/prisma/client.js';
import { Role } from '../generated/prisma/enums.js';
import { isKnownPrismaError } from '../prisma/prisma-errors.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

const userSelect = {
  id: true,
  email: true,
  name: true,
  cpf: true,
  role: true,
  active: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordService,
  ) {}

  async create(tenantId: string, dto: CreateUserDto) {
    try {
      return await this.prisma.user.create({
        data: {
          tenantId,
          email: dto.email,
          cpf: dto.cpf,
          name: dto.name,
          role: dto.role ?? Role.MEMBER,
          password: await this.passwords.hash(dto.password),
        },
        select: userSelect,
      });
    } catch (error) {
      if (isKnownPrismaError(error, 'P2002')) {
        throw new ConflictException(
          'Já existe um usuário com este e-mail ou CPF nesta ONG',
        );
      }
      throw error;
    }
  }

  async findAll(tenantId: string) {
    return this.prisma.user.findMany({
      where: { tenantId },
      select: userSelect,
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const user = await this.prisma.user.findFirst({
      where: { id, tenantId },
      select: userSelect,
    });
    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }
    return user;
  }

  async update(tenantId: string, id: string, dto: UpdateUserDto) {
    await this.findOne(tenantId, id);
    const { password, ...rest } = dto;
    try {
      return await this.prisma.user.update({
        where: { id },
        data: {
          ...rest,
          ...(password
            ? { password: await this.passwords.hash(password) }
            : {}),
        },
        select: userSelect,
      });
    } catch (error) {
      if (isKnownPrismaError(error, 'P2002')) {
        throw new ConflictException(
          'Já existe um usuário com este e-mail ou CPF nesta ONG',
        );
      }
      if (isKnownPrismaError(error, 'P2025')) {
        throw new NotFoundException('Usuário não encontrado');
      }
      throw error;
    }
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);
    return this.prisma.user.delete({
      where: { id },
      select: userSelect,
    });
  }
}
