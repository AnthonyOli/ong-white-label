# ONG White Label

Plataforma multi-tenant para ONGs: cada organização tem seus dados isolados pelo `slug` do tenant, resolvido pelo subdomínio da URL. Reúne três frentes — gestão interna da ONG, vitrine pública dos animais para adoção e captação de recursos sem pagamento online (chave Pix exibida e valores registrados manualmente).

Stack: NestJS 12 com TypeScript (ESM), Prisma 7 + PostgreSQL, Jest (unitário e e2e), `@nestjs/swagger` para OpenAPI e `@faker-js/faker` no seed. O projeto já vem instrumentado com NestJS Observe em `src/app.module.ts` (configure suas chaves `appKey`/`appSecret` para ativar a telemetria).

## Pré-requisitos

- Node.js 22+
- PostgreSQL acessível

## Setup

```bash
npm install        # postinstall roda `prisma generate`
```

Crie um arquivo `.env` na raiz com a conexão do banco:

```bash
DATABASE_URL="postgresql://usuario:senha@localhost:5432/ong"
```

Crie as tabelas a partir das migrações versionadas:

```bash
npx prisma migrate dev
```

(Sem banco disponível no momento, dá para validar o schema com `npx prisma validate`.)

Opcional: popular o banco com dados de demonstração para todas as tabelas (2 ONGs com usuários, animais, lares, pedidos de adoção, patrocinadores, campanhas e doações):

```bash
npm run seed
```

O seed usa o `PasswordService` real e imprime ao final o slug, o e-mail ADMIN e a senha demo de cada ONG (por padrão, usuário `admin@<slug>.org` com a senha impressa no log). Ele é idempotente: reexecutar apaga e recria apenas as ONGs que ele mesmo cria. Não rode o seed em banco compartilhado ou de produção — a senha demo é conhecida.

## Tenant por subdomínio

O tenant é resolvido **apenas** pelo subdomínio da URL: o primeiro rótulo do host é o `slug` da ONG (`<slug>.dominio`). Não há fallback por header, query ou variável de ambiente; sem subdomínio válido, as rotas respondem `404 Tenant não encontrado`. As únicas exceções são `GET /api` e `POST /api/tenant` (cadastro de ONG), além das rotas de documentação do Swagger.

Toda rota começa com `/api`.

Em desenvolvimento local, `localhost` puro não resolve tenant. Acesse a API por um subdomínio local:

```bash
# /etc/hosts: 127.0.0.1 minha-ong.localhost
# depois:              http://minha-ong.localhost:3000/api/public/profile

# sem mexer no /etc/hosts (curl):
curl --resolve minha-ong.localhost:3000:127.0.0.1 \
  http://minha-ong.localhost:3000/api/public/profile
```

Pré-requisito: existir um tenant cadastrado com aquele `slug` (via `POST /api/tenant` ou pelo seed).

## Rodando

```bash
npm run start:dev   # watch mode
npm run start       # boot normal
npm run build       # compila para dist/
npm run start:prod  # node dist/main
```

A porta é `PORT` (padrão: `3000`).

## Autenticação

Usuários são por ONG: `POST /api/auth/register` e `POST /api/auth/login` (sob o subdomínio da ONG) geram um JWT Bearer com `sub`, `email`, `role` e `tenantId`. As rotas internas exigem `Authorization: Bearer <token>` válido do mesmo tenant, com papéis `ADMIN` e `MEMBER` aplicados por `@Roles`/`RolesGuard` (a gestão de usuários é restrita a ADMIN; exclusões de animais, lares, campanhas e patrocinadores também são ADMIN).

Senhas: hash scrypt assíncrono com parâmetros explícitos gravados no hash (N=131072, r=8, p=1), mínimo de 8 caracteres no cadastro/criação, rehash automático no login quando o hash está em formato ou custo antigo, e limite de 5 falhas de login por tenant+e-mail a cada 15 minutos (depois disso, `429`).

## Funcionalidades

### Gestão interna (autenticada, por ONG)

- CRUD de animais com isolamento por tenant, status (`AVAILABLE`, `ADOPTED`, `IN_FOSTER`), espécie e personalidades, dados de saúde simples (vacina, castração, observações) e fotos por URLs.
- Fotos no bucket S3 por URL pré-assinada: `POST /api/animals/:id/photos/presign` cria a linha e retorna `id`, `key`, `uploadUrl` e `publicUrl`; o cliente faz PUT com o mesmo `Content-Type`. Remoção em `DELETE /api/animals/:id/photos` (apaga do S3 e da tabela `Photo`).
- Vínculo do animal ao lar temporário e ao responsável; CRUD de lares temporários.
- Gestão de usuários da ONG (somente ADMIN) e painel com contagens por status e espécie (`GET /api/animals/dashboard`).

### Vitrine pública (sem autenticação, por subdomínio)

- Perfil público da ONG e listagem somente de animais disponíveis para adoção, com busca por texto e filtros por espécie e personalidade.
- Página pública individual do animal, com contato por WhatsApp da ONG.
- Formulário público de interesse em adoção, que cria um pedido vinculado ao animal e ao tenant; a equipe aprova ou rejeita em `PATCH /api/adoption-requests/:id/status` (aprovar marca o animal como adotado). Dados de quem demonstrou interesse nunca são expostos publicamente.

### Captação (sem pagamento online)

- Patrocinadores cadastrados manualmente pela equipe, com valor mensal prometido e animal apadrinhado opcional; mural público exibe apenas quem autorizou (`showPublic`).
- Campanhas com meta pública e chave Pix da ONG exibida (sem integração de pagamento), registro manual de valores recebidos e prestação de contas pública apenas com os totais por campanha.

## Documentação da API (Swagger/OpenAPI)

Com a aplicação rodando (fora de produção):

- UI interativa: `GET /api/docs`
- JSON OpenAPI 3: `GET /api/docs-json`
- Download para importar no Postman (Import → OpenAPI), Insomnia etc.: `GET /api/docs/download` (arquivo `ong-white-label.openapi.json`, gerado em memória pelo ponto único `src/swagger.ts`, sem arquivo versionado)

O schema declara o scheme Bearer JWT e indica o acesso por subdomínio. A exposição é controlada por `SWAGGER_ENABLED`: `true`/`false` força o comportamento; sem a variável, a documentação fica aberta fora de produção e desligada em produção (sem UI registrada e com o download respondendo `404`).

## Banco de dados

O schema (`prisma/schema.prisma`) tem oito modelos: `Tenant`, `User`, `Animals`, `FosterHome`, `AdoptionRequest`, `Sponsor`, `Campaign` e `Donation`. Todos os `id` são UUID v7 (`@default(uuid(7))`, ordenáveis no tempo), gerados pelo cliente Prisma — as colunas são TEXT sem default no banco, então trocas de versão do UUID não exigem migration. Migrações ficam em `prisma/migrations/` e a config do CLI em `prisma7.config.ts`.

## Testes e lint

Jest em modo ESM (VM modules) com ts-jest é o runner único; a cobertura usa o provider `v8`. Os e2e sobem a aplicação com mock de `PrismaService`, sem precisar de banco.

```bash
npm run test        # unitários (src/**/*.spec.ts)
npm run test:e2e    # e2e HTTP (test/*.e2e-spec.ts)
npm run test:cov    # unitários com cobertura v8
npm run lint        # oxlint type-aware em src/ e test/
npm run build       # nest build
```

## Variáveis de ambiente

| Variável           | Obrigatória | Descrição                                                                 |
| ------------------ | ----------- | ------------------------------------------------------------------------- |
| `DATABASE_URL`     | Sim         | Conexão PostgreSQL usada pelo Prisma e pelo seed.                         |
| `S3_BUCKET`        | Sim p/ fotos | Nome do bucket S3 das fotos dos animais.                                 |
| `S3_REGION`        | Sim p/ fotos | Região do bucket (aceita `AWS_REGION`); credenciais pela cadeia padrão da AWS. |
| `PORT`             | Não         | Porta da aplicação (padrão: `3000`).                                      |
| `SWAGGER_ENABLED`  | Não         | `true`/`false` para forçar a documentação; sem ela, aberta fora de produção e desligada em produção. |

## Estrutura

- `src/` — módulos por domínio (`auth`, `tenant`, `users`, `animals`, `foster-homes`, `adoptions`, `campaigns`, `sponsors`, `public`), guards/decorators comuns em `src/common/`, middleware de tenant em `src/middlewares/`, Prisma em `src/prisma/` e o ponto único do OpenAPI em `src/swagger.ts`.
- `prisma/` — `schema.prisma`, `migrations/` e `seed.ts` (Faker).
- `test/` — e2e HTTP (app, tenant por subdomínio e Swagger).
- `TODO.md` — decisões registradas, estado por fase e registro de progresso; é a fonte do que já foi concluído e do que está fora de escopo.

## Fora de escopo por enquanto

Pagamento online/Pix automático, upload de fotos para armazenamento próprio, notificações automáticas e termo de adoção digital com assinatura — detalhados em [TODO.md](TODO.md).

## Licença

Projeto privado (`UNLICENSED` no `package.json`).
