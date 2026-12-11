# TODO — ONG White Label

## Decisões registradas

- As três frentes são importantes: gestão interna, vitrine pública e captação.
- Sem pagamentos online por enquanto.
- Cada ONG fica em um subdomínio próprio, pelo `slug` do tenant.
- A construção segue em fases sequenciais, da fundação para o público.
- Este arquivo deve ser atualizado conforme o progresso de cada item.
- Jest como runner único de testes, substituindo o Vitest (sem os dois ao mesmo tempo).
- Testes rodam com Jest em modo ESM (VM modules) e ts-jest, acompanhando o ESM do NestJS 12.
- Cobertura de testes com o provider `v8` do Jest.

## Estado atual confirmado

- [x] Base NestJS 12 com TypeScript configurada.
- [x] Schema Prisma e migrações de `Tenant`, `User`, `Animals` e `FosterHome`.
- [x] Rotas CRUD geradas para tenant, animals e sponsors.
- [x] Rota raiz que retorna `Hello World!`.
- [x] Services ainda retornam strings fixas do template.
- [x] DTOs e entities ainda estão vazios e sem validação.
- [x] Aplicação ainda não está ligada ao banco com Prisma.
- [x] Middleware de tenant existe, mas não está ligado a nenhum módulo.
- [x] `User` e `FosterHome` ainda não têm módulo, controller nem service.
- [x] `Sponsors` ainda não tem modelo no banco.

## Fase 0 — Fundação

- [x] Criar e ligar o serviço Prisma à aplicação.
- [x] Resolver o tenant pelo subdomínio, usando o `slug` do tenant.
- [x] Tratar o desenvolvimento local, que não tem subdomínio de ONG.
- [x] Disponibilizar o tenant resolvido para controllers e services.
- [x] Filtrar toda consulta de dados pelo tenant da requisição.
- [x] Criar autenticação de usuários por ONG.
- [x] Manter os papéis ADMIN e MEMBER no controle de acesso.
- [x] Adicionar validação aos DTOs de entrada.
- [x] Usar UUID nos parâmetros de rota, em vez de número.
- [x] Revisar unicidades de `User` para permitir a mesma pessoa em ONGs distintas.

## Fase 1 — Gestão interna

- [x] Implementar o CRUD real de animais, com isolamento por tenant.
- [x] Implementar o CRUD real de lares temporários.
- [x] Implementar a gestão de usuários da ONG.
- [x] Adicionar status ao animal, como disponível, adotado ou em lar temporário.
- [x] Adicionar dados de saúde simples, como vacina, castração e observações.
- [x] Permitir fotos do animal por URLs cadastradas pela equipe.
- [x] Vincular o animal ao lar temporário e ao responsável.
- [x] Exibir um painel com contagens básicas por status e espécie.

## Fase 2 — Vitrine pública por subdomínio

- [x] Expor o perfil público da ONG pelo subdomínio.
- [x] Adicionar descrição pública e dados de apresentação da ONG.
- [x] Listar publicamente só os animais disponíveis para adoção.
- [x] Adicionar busca e filtros por espécie e personalidade.
- [x] Criar a página pública individual do animal.
- [x] Expor `healthNotes` na página pública individual do animal (`GET /api/public/animals/:id`).
- [x] Exibir contato por WhatsApp na página do animal.
- [x] Criar o formulário público de interesse em adoção.
- [x] Criar o registro do pedido de adoção por animal e tenant.
- [x] Permitir aprovar ou rejeitar o pedido de adoção pela equipe.
- [x] Impedir a exibição pública de dados de quem apenas demonstrou interesse.

## Fase 3 — Captação sem pagamento online

- [x] Criar o modelo de sponsors e padrinhos no banco.
- [x] Permitir o cadastro manual de sponsors pela equipe da ONG.
- [x] Registrar valor mensal prometido e animal apadrinhado, se houver.
- [x] Exibir mural público de apoiadores apenas com quem autorizar.
- [x] Criar campanhas de doação com meta pública.
- [x] Exibir a chave Pix da ONG, sem integração de pagamento.
- [x] Registrar manualmente os valores recebidos das campanhas.
- [x] Publicar a prestação de contas a partir dos registros manuais.
- [x] Associar um ou mais animais a cada campanha (relação N-N), com os animais visíveis nas respostas internas e na vitrine pública.

## Marco — Documentação Swagger/OpenAPI e download para Postman

Objetivo: publicar a documentação da API com `@nestjs/swagger`, servir a UI do Swagger e oferecer o download do documento OpenAPI para importar como collection em clientes HTTP (Postman, Insomnia etc.), sem manter arquivo gerado à mão versionado.

Decisões fechadas na implementação:

- Caminhos: UI em `/api/docs`, JSON em `/api/docs-json` e download em `GET /api/docs/download` (`ong-white-label.openapi.json`), todos montados pelo ponto único `src/swagger.ts` e isentos do `TenantMiddleware`.
- Formato do download: OpenAPI 3 em JSON gerado em memória por `SwaggerModule.createDocument` (sem arquivo versionado), importável no Postman via Import → OpenAPI; o scheme bearer e o header `x-tenant-slug` com exemplo permitem à collection nascer com token e tenant configuráveis. Collection v2.1 não é gerada.
- Exposição por ambiente: `SWAGGER_ENABLED=true/false` força o comportamento; sem a variável, a documentação fica aberta fora de produção e desligada em produção (sem UI registrada e com o download respondendo 404).
- Instalada a versão 12.1.3 do `@nestjs/swagger` (peers do Nest 12 conferidos), que serve a UI internamente, sem `swagger-ui-express` direto; o `PartialType` passou a vir do próprio `@nestjs/swagger` e a dependência direta `@nestjs/mapped-types` foi removida.
- Validação no Postman: a estrutura do arquivo (JSON parseável, paths protegidos e públicos, header de tenant e bearer, sem segredo) foi conferida pelos testes e2e; a importação real no Postman segue pendente de teste manual (item aberto acima).

- [x] Instalar `@nestjs/swagger` em versão compatível com o NestJS 12/Express do projeto (confirmar peer dependencies na instalação; não adicionar `swagger-ui-express` direto se ele já vier como dependência do módulo).
- [x] Criar um ponto único de criação do documento (helper/provider reutilizável, ex.: `src/swagger.ts`): `DocumentBuilder` com título, descrição e versão vindos de `package.json` (`name`/`version`), `addBearerAuth()` para o JWT `Authorization: Bearer` já exigido pelo `AuthGuard`, e tags por módulo. Esse ponto único é usado pela UI em `src/main.ts` e pelo endpoint de download — nada de montar o `DocumentBuilder` duas vezes.
- [x] Publicar a UI com `SwaggerModule.setup(...)` em `src/main.ts`, em caminho a definir (sugestão: `/api/docs`), incluindo o JSON gerado em `/api/docs-json`. Extrair o setup para esse helper reutilizável também permite ligá-lo no e2e, que sobe a aplicação sem passar por `src/main.ts`.
- [x] Isentar as rotas do Swagger do `TenantMiddleware` (`src/middlewares/tenant.middleware.ts`, aplicado a `*` em `AppModule`): UI, `*-json` e endpoint de download não podem responder 404 `Tenant não encontrado` sem subdomínio nem header. A isenção atual só cobre `GET /` e `POST /tenant`; estendê-la por prefixo/caminho e cobrir com teste.
- [x] Anotar os controllers existentes com `@ApiTags` por módulo (`auth`, `tenant`, `users`, `animals`, `foster-homes`, `adoption-requests`, `campaigns`, `sponsors`, `public` e a raiz) e cada rota com `@ApiOperation` (summary) e respostas de erro conforme a rota (400 de validação, 401/403 dos guards, 404 de tenant/recurso).
- [x] Aplicar `@ApiBearerAuth()` só nos controllers já protegidos por `@UseGuards(AuthGuard, RolesGuard)` (`animals`, `foster-homes`, `users`, `adoption-requests`, `campaigns`, `sponsors`), mantendo sem bearer `auth`, `public`, o `POST /tenant` público e a raiz, como hoje.
- [x] Documentar o tenant no OpenAPI: header `x-tenant-slug` (e a query `?tenant=`) como parâmetro global ou por operação, para a collection importada já nascer com o header configurável por variável; registrar o subdomínio como via alternativa na descrição. Nenhum token real embutido no esquema.
- [x] Adicionar `@ApiProperty`/`@ApiPropertyOptional` aos DTOs de entrada (create, list-query e update de `animals`, `tenant`, `users`, `foster-homes`, `campaigns`, `sponsors`, `adoptions`, `public` e `auth`), com `enum` dos enums do Prisma onde aplicável (ex.: `Specie`, `Personality`, `AnimalStatus`). Reusar as regras já validadas pelo class-validator; não duplicar validação em texto.
- [x] Trocar o `PartialType` de `@nestjs/mapped-types` para o de `@nestjs/swagger` nos seis `update-*.dto.ts` (`animals`, `tenant`, `users`, `foster-homes`, `campaigns`, `sponsors`), para o schema de update herdar as properties do create; conferir no JSON gerado que nenhuma property some.
- [x] Decidir e registrar o formato do download: padrão é o OpenAPI 3 em JSON gerado por `SwaggerModule.createDocument`, que o Postman importa nativamente (Import → OpenAPI) e converte em collection. Só gerar Postman Collection v2.1 por conversão (nova dependência/conversor) se a importação real falhar — não manter os dois formatos.
- [x] Criar um único endpoint de download (caminho a definir junto com o da UI, ex.: `GET /api/docs/download`) servindo esse documento com `Content-Type: application/json` e `Content-Disposition: attachment` (ex.: `ong-white-label.openapi.json`), reaproveitando o ponto único do documento — o controller obtém o documento da inicialização ou o gera sob demanda pelo mesmo helper, sem duplicar `createDocument` nem ler arquivo em disco. Endpoint isento de tenant e sem `AuthGuard` (o arquivo não contém segredo), salvo decisão contrária registrada no marco.
- [x] Decidir a exposição da UI e do download por ambiente e registrar: aberto apenas em desenvolvimento é o padrão; em produção, proteger (ex.: só ADMIN) ou desligar por variável de ambiente (ex.: `SWAGGER_ENABLED`), sem deixar a UI pública por omissão.
- [x] Teste unitário do helper de configuração: título/versão do `package.json`, scheme bearer presente e tags esperadas.
- [x] Testes e2e no padrão de `test/app.e2e-spec.ts` (mock de `PrismaService`, app com o setup do Swagger ligado pelo helper): `GET /` continua 200; a UI responde 200 em HTML; o `*-json` responde 200 com `openapi: 3.x`, paths dos módulos e `securitySchemes` bearer; UI, JSON e download respondem sem tenant (sem o 404 do middleware).
- [x] Teste e2e do download: status 200, `Content-Disposition` de anexo, JSON parseável contendo ao menos um path protegido e um público, variáveis de collection (`{{baseUrl}}`, `{{tenantSlug}}`, `{{token}}`) quando aplicável, e nenhum segredo/token no arquivo.
- [ ] Validar a importação real do arquivo baixado no Postman (Import a partir do arquivo) e, se disponível, em outro cliente HTTP; registrar o resultado e corrigir o formato se rotas, headers ou bearer converterem errado. Esta validação manual decide a task do formato acima.
- [x] Fechar o marco só com `npm run build`, `npm run lint`, `npm test` e `npm run test:e2e` verdes, marcando os itens acima conforme o progresso neste arquivo.

## Testes com Jest

Etapas da migração do Vitest para o Jest, na branch `feat/testes-jest`:

- [x] Registrar o baseline do Vitest (contagem de testes e cobertura com `npm run test:cov`) como régua de paridade.
- [x] Instalar `jest`, `@types/jest` e `ts-jest` como devDependencies, mantendo o Vitest instalado nesta etapa.
- [x] Criar as configs do Jest (unitária e e2e) com ts-jest em modo ESM (VM modules), `moduleNameMapper` para os imports `.js`, ambiente `node` e `isolatedModules: true`; trocar `"vitest/globals"` por `"jest"` no `tsconfig.json` (validar com `npx jest --listTests` listando os 21 specs).
- [x] Migrar os specs de `vi.*` para `jest.*` (93× `vi.fn`, `clearAllMocks` e fake timers em 18 arquivos), sem mudar asserts nem lógica de teste.
- [x] Atingir a paridade: `npm test` com pelo menos os 72 testes atuais verdes e cobertura `v8` comparada ao baseline.
- [x] Portar o e2e para o Jest com mock de `PrismaService` via `overrideProvider`, para rodar sem banco (`npm run test:e2e`).
- [x] Remover Vitest, `@vitest/coverage-v8`, `vite` e os `vitest.config*.ts`; apontar os scripts `test*` para o Jest e validar build, lint, testes e e2e verdes.
- [ ] (Opcional, backlog separado) Adicionar testes e2e HTTP de guards (401/403), tenant não encontrado e validação de entrada (400).

## Segurança — hash de senhas

Correção do hash de senhas de usuários, na branch `feat/password-hash-hardening` (empilhada no PR do marco Swagger):

- [x] Trocar o `scryptSync` com padrões implícitos do Node por scrypt assíncrono com parâmetros explícitos (N=131072, r=8, p=1, mínimo do OWASP) gravados no formato `scrypt$<N>$<r>$<p>$<salt>$<hash>`.
- [x] Manter a verificação dos hashes legados (`scrypt$<salt>$<hash>`, N=16384) e refazer o hash com os parâmetros atuais no login (`needsRehash` + update oportunístico no `AuthService`).
- [x] Limitar tentativas de login: 5 falhas por tenant+e-mail a cada 15 minutos bloqueiam com 429 (`LoginThrottleService`, em memória por instância).
- [x] Exigir senha mínima de 8 caracteres no registro e na criação de usuários; o login não exige mínimo, para senhas antigas continuarem entrando e serem migradas no rehash.
- [x] Cobrir formato novo/legado, `needsRehash`, throttle (limite, limpeza no sucesso e expiração da janela) e rehash/bloqueio no login com testes unitários; `npm run build`, `npm run lint`, `npm test` (88 testes) e `npm run test:e2e` verdes.

## Banco — IDs em UUID v7

Troca dos IDs de todas as tabelas de UUID v4 para UUID v7 (ordenável no tempo), na branch `feat/uuidv7-ids`:

- [x] Trocar `@default(uuid())` por `@default(uuid(7))` nos `id` de `Tenant`, `User`, `Animals`, `FosterHome`, `AdoptionRequest`, `Sponsor`, `Campaign` e `Donation` no `schema.prisma`.
- [x] Confirmar com `prisma migrate diff` que a troca é só no cliente (colunas TEXT sem default no banco): diff vazio, nenhuma migration SQL nova.
- [x] Regenerar o client (`prisma generate`; `src/generated/` é gitignored e sai no postinstall) e comprovar geração real contra o banco local: insert de tenant de sonda gerou id com nibble de versão 7 e variante RFC 4122, com a linha removida em seguida.
- [x] Validar `npm run build`, `npm run lint`, `npm test` (88 testes) e `npm run test:e2e` (11 testes) verdes.

## Banco — seed com Faker

Seeders para todas as tabelas com `@faker-js/faker`, na branch `feat/seed-faker`:

- [x] Criar `prisma/seed.ts` (rodado com `tsx`, novo devDependency junto do Faker) cobrindo as oito tabelas: 2 ONGs com grafo completo por ONG — 1 ADMIN + 2 usuários, 2 lares, 6 animais (3 disponíveis, 2 em lar, 1 adotado), pedidos de adoção coerentes (aprovado para o adotado, pendentes para disponíveis), 3 patrocinadores, 2 campanhas (ativa e finalizada) e 6 doações.
- [x] Usar o `PasswordService` real para o hash da senha demo conhecida (`senha12345`, impressa com o e-mail ADMIN de cada ONG) e gerar CPF com dígitos verificadores válidos, já que o Faker não tem gerador de CPF.
- [x] Tornar o seed idempotente: semente fixa do Faker (`faker.seed`) para slugs estáveis e remoção prévia das ONGs do seed por slug (cascade limpa o grafo) antes de recriar; o seed falha se alguma tabela terminar vazia.
- [x] Ligar `npm run seed` e `migrations.seed` no `prisma7.config.ts` (valido também via `npx prisma db seed`), executar três vezes contra o banco local com contagens estáveis (2/6/12/4/6/6/4/12 por tabela) e manter build, lint, testes e e2e verdes.

## Tenant — apenas subdomínio

O tenant passa a ser resolvido somente pelo subdomínio da URL, na branch `feat/tenant-subdominio` (substitui os fallbacks de header, query e `DEFAULT_TENANT_SLUG` registrados antes):

- [x] Simplificar o `TenantMiddleware`/`extractTenantSlug` para ler só o primeiro rótulo do host (`extractTenantSlug(hostname)`), ignorando hosts locais e `www`; desenvolvimento local exige `<slug>.localhost` via `/etc/hosts` ou `curl --resolve`.
- [x] Corrigir bug pré-existente exposto pela prova real: no mount wildcard do Express 5 o `req.path` chega stripado (`/`) e a isenção da raiz liberava tudo sem resolver tenant (controllers recebiam tenant `undefined`); a isenção agora usa o pathname de `req.originalUrl`.
- [x] Remover o decorator `TenantSwagger` (header `x-tenant-slug` e query `tenant`) dos controllers e do código; descrição e servidor do OpenAPI (`http://{slug}.localhost:<porta>`) passam a indicar o subdomínio, e o log do seed imprime a URL por subdomínio.
- [x] Cobrir com testes: `extractTenantSlug` só por host, e2e novo de tenant (subdomínio resolve e cai no guard com 401, localhost com header/query dá 404, subdomínio inexistente dá 404, rotas isentas intactas) e prova real contra o banco local (subdomínio 200 com perfil da ONG semeada, localhost+header 404); build, lint, 87 unitários e 15 e2e verdes.

## Fotos — upload em bucket S3

Upload das fotos dos animais em bucket S3 via URL pré-assinada, na branch `feat/fotos-s3`:

- [x] Instalar `@aws-sdk/client-s3` e `@aws-sdk/s3-request-presigner`.
- [x] Criar `StorageService`: chave `<slug>/animals/<animalId>/<uuid>.<ext>`, URL pré-assinada de PUT (5 min), exclusão e URL pública `https://<bucket>.s3.<region>.amazonaws.com/<chave>`; config por `S3_BUCKET` e `S3_REGION` (ou `AWS_REGION`), credenciais pela cadeia padrão da AWS.
- [x] Criar `POST /animals/:id/photos/presign` (MEMBER+, isolado por tenant) retornando `key`, `uploadUrl` e `publicUrl`; o cliente faz PUT com o mesmo `Content-Type` e confirma adicionando a URL pública em `photos` via `PATCH /animals/:id`.
- [x] Criar `DELETE /animals/:id/photos` (MEMBER+, isolado por tenant) com `{ key }`: rejeita chave fora do prefixo do animal, apaga o objeto no S3 e remove a URL pública de `photos`.
- [x] Manter `photos` como lista de URLs: fotos antigas externas seguem válidas e a vitrine pública não muda.
- [x] Cobrir com testes: chave/URL/validação de tipo no `StorageService`, 404/400 e isolamento no `AnimalsService`, e e2e de guarda (401) e tenant (404) das novas rotas.
- [x] Documentar `S3_BUCKET`/`S3_REGION` e o fluxo de upload no README.
- [x] Validar `npm run build`, `npm run lint`, `npm test` e `npm run test:e2e` verdes.

## Fotos — tabela própria

Fotos em tabela `Photo` com coluna discriminadora, na branch `feat/fotos-tabela`:

- [x] Criar modelo `Photo` (`id` UUID v7, `tenantId`, coluna `type` com enum `PhotoOwnerType` iniciado em `ANIMAL`, coluna `subtype` com enum `PhotoSubtype`: `PROFILE`, `BANNER`, `GALLERY` com padrão `GALLERY`, `animalId` opcional, `key` única, `url`, `contentType`) com cascade por tenant e animal; `Tenant` e `Animals` passam a expor a relação `photos`.
- [x] Aceitar `subtype` opcional no `POST /api/animals/:id/photos/presign` (omissão vira `GALLERY`); seed marca a primeira foto do animal como `PROFILE`.
- [x] Remover `photos` (lista de URLs) de `Animals`, do `CreateAnimalDto`/`UpdateAnimalDto` e da vitrine; `POST /animals/:id/photos/presign` cria a linha e `DELETE /animals/:id/photos` apaga no S3 e na tabela (tolera objeto já ausente no S3).
- [x] Migrar com backfill: as URLs existentes viram linhas `ANIMAL` (chave derivada da URL) em vez de serem descartadas.
- [x] Seed cria linhas `Photo` por animal (1–3 por animal) e conta `photos`.
- [x] Cobrir com testes: criação da linha no presign, remoção com escopo por tenant+animal, linha removida mesmo sem objeto no S3, 404 fora do tenant e ausência de `photos` nos DTOs de animal no OpenAPI.
- [x] Validar `npm run build`, `npm run lint`, `npm test` (104 testes) e `npm run test:e2e` (18 testes) verdes, mais seed real contra o banco local (12 animais, 25 fotos).

## Prefixo /api em todas as rotas

Na branch `feat/fotos-tabela`:

- [x] Ligar `app.setGlobalPrefix('api')` no `main.ts` e replicar nos quatro e2e (o `main.ts` não roda nos testes).
- [x] Manter o Swagger nos mesmos URLs finais: `setup` com `docs`/`docs/download` (o prefixo global completa para `/api/docs`, `/api/docs-json` e `/api/docs/download`); isenções do `TenantMiddleware` em `GET /api` e `POST /api/tenant`.
- [x] Atualizar os paths dos e2e, as asserções de `doc.paths` (`/api/animals`, `/api/public/animals`) e o README.
- [x] Validar `npm run build`, `npm run lint`, `npm test` e `npm run test:e2e` verdes.

## Fora do escopo por enquanto

- [ ] Pagamento online, Pix automático e cobrança recorrente.
- [ ] Notificações automáticas por e-mail ou WhatsApp.
- [ ] Termo de adoção digital com assinatura eletrônica.

## Registro de progresso

- 2026-12: Estrutura inicial criada, com schema, migrações e scaffolds de módulos.
- 2026-12: Decididas as três frentes, sem pagamentos online e com subdomínio por ONG.
- 2026-12: Fase 0 concluída — PrismaService ligado à aplicação, tenant resolvido pelo subdomínio com fallback para desenvolvimento local (header `x-tenant-slug`, `?tenant=` e `DEFAULT_TENANT_SLUG`), autenticação por ONG com papéis ADMIN e MEMBER, validação nos DTOs de entrada, UUIDs nos parâmetros de rota e unicidades de usuário por tenant.
- 2026-12: Fase 1 concluída — CRUD real de animais e lares temporários com isolamento por tenant, gestão de usuários da ONG restrita a ADMIN, status, vacina, castração, observações de saúde e fotos por URL no animal, vínculo com lar temporário e responsável, e painel com contagens por status e espécie.
- 2026-12: Fase 2 concluída — perfil público da ONG por subdomínio, vitrine apenas com animais disponíveis, busca e filtros por espécie/personalidade, página pública do animal com contato de WhatsApp, formulário de interesse com registro de pedido de adoção e aprovação/rejeição pela equipe (aprovar marca o animal como adotado); dados de quem demonstrou interesse nunca são expostos publicamente.
- 2026-12: Fase 3 concluída — sponsors e padrinhos no banco com cadastro manual pela equipe, valor mensal prometido e animal apadrinhado opcionais, mural público apenas com apoiadores que autorizaram, campanhas com meta pública e chave Pix exibida sem integração de pagamento, valores recebidos registrados manualmente e prestação de contas pública somente com totais por campanha.
- 2026-12: Adicionado a este arquivo o plano de migração dos testes para Jest (seção "Testes com Jest", 8 etapas ainda não implementadas).
- 2026-12: Migração para Jest concluída — suíte unitária (72 testes em 21 arquivos) e e2e rodando no Jest 30 em modo ESM com ts-jest, cobertura v8 equivalente ao baseline do Vitest (60,9% de statements contra 61,84%), Vitest removido; o e2e com mock de PrismaService expôs e corrigiu a falta de exportação de `TenantService` no `TenantModule`.
- 2026-12: Criado o marco de documentação Swagger/OpenAPI neste arquivo (17 tasks ainda não implementadas): setup com `@nestjs/swagger`, UI, anotação de controllers/DTOs, isenção do `TenantMiddleware` e endpoint de download do documento para importar como collection em clientes HTTP como o Postman.
- 2026-12: Marco de documentação concluído (exceto a importação real no Postman, pendente de teste manual): `@nestjs/swagger` 12.1.3 com ponto único em `src/swagger.ts`, UI em `/api/docs`, download OpenAPI 3 em `/api/docs/download`, controllers e DTOs anotados com bearer apenas nas rotas protegidas, tenant documentado por header/query e desligamento por `SWAGGER_ENABLED` fora de desenvolvimento; `npm run build`, `npm run lint`, `npm test` (79 testes) e `npm run test:e2e` (11 testes) verdes.
- 2026-12: Hash de senhas reforçado na branch `feat/password-hash-hardening` — scrypt assíncrono com N=131072/r=8/p=1 gravados no hash, verificação do formato legado com rehash oportunístico no login, throttle de 5 falhas por tenant+e-mail em 15 minutos com 429, e senha mínima de 8 no cadastro/criação (login sem mínimo para migrar senhas antigas); `npm run build`, `npm run lint`, `npm test` (88 testes) e `npm run test:e2e` (11 testes) verdes.
- 2026-12: IDs de todas as tabelas trocados para UUID v7 na branch `feat/uuidv7-ids` — `@default(uuid(7))` nos oito modelos do `schema.prisma`, sem migration SQL (geração é do cliente Prisma e as colunas são TEXT sem default; `prisma migrate diff` vazio), com geração real comprovada contra o banco local; `npm run build`, `npm run lint`, `npm test` (88 testes) e `npm run test:e2e` (11 testes) verdes.
- 2026-12: Seeders com `@faker-js/faker` na branch `feat/seed-faker` — `prisma/seed.ts` via `tsx` (scripts `npm run seed` e `prisma db seed` ligados no `prisma7.config.ts`) populando as oito tabelas com duas ONGs de grafo completo e coerente, senha demo conhecida pelo `PasswordService` real, CPF com dígitos verificadores e reexecução idempotente por slug; executado três vezes contra o banco local com contagens estáveis e gates verdes.
- 2026-12: Tenant resolvido apenas pelo subdomínio na branch `feat/tenant-subdominio` — removidos os fallbacks de header `x-tenant-slug`, query `?tenant=` e `DEFAULT_TENANT_SLUG` (middleware, decorator `TenantSwagger`, descrição/servidor do OpenAPI e log do seed), com correção do bug em que `req.path` stripado pelo mount wildcard do Express 5 fazia a isenção da raiz liberar todas as rotas sem tenant; prova real contra o banco local (subdomínio 200, localhost+header 404) e gates verdes (build, lint, 87 unitários, 15 e2e).
- 2026-12: Fotos em tabela própria na branch `feat/fotos-tabela` — modelo `Photo` com coluna `type` (`ANIMAL`) e relação em tenant/animal no lugar da lista de URLs, presign cria a linha, remoção apaga no S3 e na tabela, migração com backfill das URLs existentes, seed e gates verdes (build, lint, 103 unitários, 18 e2e).
- 2026-12: README atualizado na branch `feat/readme` a partir das seções concluídas deste arquivo — substituído o template padrão do Nest por setup completo (install, `.env`, migrate, seed), tenant apenas por subdomínio com acesso local via `/etc/hosts`/`curl --resolve`, autenticação e hash de senhas, as três frentes funcionais, Swagger/download para Postman com `SWAGGER_ENABLED`, banco com UUID v7, testes Jest/lint e variáveis de ambiente; comandos do README conferidos contra o `package.json`.
