import type { INestApplication } from '@nestjs/common';
import {
  DocumentBuilder,
  SwaggerModule,
  type OpenAPIObject,
} from '@nestjs/swagger';
import { readFileSync } from 'node:fs';

// O setup do Swagger monta middleware direto (fora do prefixo global),
// por isso leva o caminho absoluto; o download é rota de controller
// (sob o prefixo), por isso leva o caminho relativo.
export const SWAGGER_PATH = 'api/docs';
export const SWAGGER_DOWNLOAD_PATH = 'docs/download';
export const SWAGGER_JSON_FILENAME = 'ong-white-label.openapi.json';

export const SWAGGER_TAGS = [
  'app',
  'auth',
  'tenant',
  'users',
  'animals',
  'foster-homes',
  'adoption-requests',
  'campaigns',
  'sponsors',
  'public',
] as const;

const TAG_DESCRIPTIONS: Record<string, string> = {
  app: 'Raiz da aplicação e download do documento OpenAPI',
  auth: 'Registro e login de usuários da ONG',
  tenant: 'Cadastro e gestão das ONGs (tenants)',
  users: 'Gestão de usuários da ONG (somente ADMIN)',
  animals: 'CRUD de animais e painel da ONG (autenticado)',
  'foster-homes': 'Lares temporários (autenticado)',
  'adoption-requests': 'Pedidos de adoção recebidos (autenticado)',
  campaigns: 'Campanhas, chave Pix e doações manuais (autenticado)',
  sponsors: 'Padrinhos e apoiadores (autenticado)',
  public: 'Vitrine pública por subdomínio, sem autenticação',
};

/**
 * A documentação fica aberta fora de produção. `SWAGGER_ENABLED=true/false`
 * força o comportamento; sem a variável, produção desliga a UI e o download.
 */
export function isSwaggerEnabled(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  if (env.SWAGGER_ENABLED === 'true') {
    return true;
  }
  if (env.SWAGGER_ENABLED === 'false') {
    return false;
  }
  return env.NODE_ENV !== 'production';
}

function readPackageMeta(): { name: string; version: string } {
  const raw = readFileSync(
    new URL('../package.json', import.meta.url),
    'utf8',
  );
  const pkg = JSON.parse(raw) as { name: string; version: string };
  return { name: pkg.name, version: pkg.version };
}

export function createOpenApiConfig(): Omit<OpenAPIObject, 'paths'> {
  const { name, version } = readPackageMeta();
  const port = process.env.PORT ?? 3000;
  const builder = new DocumentBuilder()
    .setTitle(name)
    .setDescription(
      'API da plataforma ONG White Label. Cada ONG é isolada por tenant, ' +
        'resolvido apenas pelo subdomínio da URL (`<slug>.dominio`). Em ' +
        'desenvolvimento local, acesse a API por ' +
        `\`http://<slug>.localhost:${port}\` (entrada em /etc/hosts ou ` +
        'curl --resolve). Baixe este documento em GET /api/docs/download ' +
        'e importe no Postman (Import → OpenAPI) ou em outro cliente HTTP.',
    )
    .setVersion(version)
    .addServer(
      `http://{slug}.localhost:${port}`,
      'Desenvolvimento local por subdomínio',
      {
        slug: {
          default: 'minha-ong',
          description: 'Slug da ONG (subdomínio)',
        },
      },
    )
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        in: 'header',
        description: 'Token JWT obtido em POST /api/auth/login',
      },
      'bearer',
    );
  for (const tag of SWAGGER_TAGS) {
    builder.addTag(tag, TAG_DESCRIPTIONS[tag]);
  }
  return builder.build();
}

let cachedDocument: OpenAPIObject | null = null;

export function createOpenApiDocument(
  app: INestApplication,
): OpenAPIObject {
  cachedDocument = SwaggerModule.createDocument(app, createOpenApiConfig());
  return cachedDocument;
}

export function getOpenApiDocument(): OpenAPIObject | null {
  return cachedDocument;
}

export function setupSwagger(
  app: INestApplication,
): OpenAPIObject | null {
  if (!isSwaggerEnabled()) {
    return null;
  }
  const document = createOpenApiDocument(app);
  SwaggerModule.setup(SWAGGER_PATH, app, document, {
    swaggerOptions: { persistAuthorization: true },
  });
  return document;
}
