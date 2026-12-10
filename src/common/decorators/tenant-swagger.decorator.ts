import { applyDecorators } from '@nestjs/common';
import { ApiHeader, ApiQuery } from '@nestjs/swagger';

/**
 * Documenta a resolução do tenant nas operações: subdomínio em produção e,
 * em desenvolvimento local, o header `x-tenant-slug` ou a query `?tenant=`.
 */
export const TenantSwagger = () =>
  applyDecorators(
    ApiHeader({
      name: 'x-tenant-slug',
      required: false,
      description:
        'Slug da ONG (tenant). Em produção o tenant vem do subdomínio ' +
        '`<slug>.dominio`; em desenvolvimento local use este header.',
      schema: { type: 'string', example: 'minha-ong' },
    }),
    ApiQuery({
      name: 'tenant',
      required: false,
      description:
        'Slug da ONG (tenant). Alternativa ao header `x-tenant-slug` ' +
        'em desenvolvimento local.',
      schema: { type: 'string', example: 'minha-ong' },
    }),
  );
