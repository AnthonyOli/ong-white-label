# Graph Report - ong-white-label  (2026-12-09)

## Corpus Check
- 174 files · ~52,732 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .toml 1, .prisma 1)

## Summary
- 883 nodes · 1729 edges · 59 communities (31 shown, 28 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 86 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Autenticação e acesso a dados
- Campanhas e doações manuais
- Gestão interna de animais
- Tenant por subdomínio
- Vitrine pública e adoção
- Sponsors e padrinhos
- Prisma Client API e adapters
- Composição de módulos da aplicação
- Login e registro de usuários
- Configuração do Prisma ORM 7
- Upgrade para Prisma v7
- Pedidos de adoção da equipe
- Lares temporários
- Gestão de usuários da ONG
- Prisma Compute e deploy
- Manifesto do projeto
- Configuração do TypeScript
- Dependências de desenvolvimento
- Setup do Prisma ORM
- Prisma Postgres provisionamento
- Scripts npm do projeto
- Dependências de produção
- Migração MongoDB para Prisma 8
- Decisão ficar ou migrar MongoDB
- Setup Prisma MongoDB e SQL
- Configuração do lint
- Configuração de build TypeScript
- Configuração dos testes Jest
- Configuração do Nest CLI
- Generator prisma-client e schema
- prisma.config.ts e datasource
- Testes Jest e ciclo
- Config prisma7 com dotenv
- Fundação multi-tenant e papéis
- Redirect prisma-database-setup
- Versões mínimas Prisma 7
- Entrypoints do client gerado
- MongoDB fora do Prisma 7
- TODO como contexto de tarefas
- Frentes do produto ONG
- Fase 2 vitrine pública
- Fase 3 captação sem pagamento
- Cache do Prisma Accelerate
- URL direta para migrations
- Adapter Prisma Postgres ppg
- SSL em adapters SQL
- Carregamento de env no Bun
- Arquivos env com dotenv-cli
- Troubleshooting ERR_REQUIRE_ESM
- Migrations e seed na config
- Config em monorepo
- Remoção do rejectOnNotFound
- engineType client
- Entrypoints gerados do client
- Instruções permanentes CLAUDE.md
- Deploy NestJS Mau
- README do starter NestJS

## God Nodes (most connected - your core abstractions)
1. `@nestjs/common` - 51 edges
2. `CurrentTenant` - 46 edges
3. `PrismaService` - 34 edges
4. `CampaignsService` - 26 edges
5. `Prisma CLI Skill` - 24 edges
6. `@nestjs/testing` - 20 edges
7. `compilerOptions` - 20 edges
8. `TokenService` - 18 edges
9. `class-validator` - 16 edges
10. `CreateSponsorDto` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Metrics Preview Feature Removed` --semantically_similar_to--> `NestJS Observe Observability`  [INFERRED] [semantically similar]
  .agents/skills/prisma-upgrade-v7/references/removed-features.md → README.md
- `Prisma Schema Tenant User Animals FosterHome Sponsors` --conceptually_related_to--> `prisma-client Generator`  [INFERRED]
  TODO.md → .agents/skills/prisma-upgrade-v7/SKILL.md
- `prisma db push` --semantically_similar_to--> `prisma migrate dev`  [INFERRED] [semantically similar]
  .agents/skills/prisma-cli/references/db-push.md → .agents/skills/prisma-cli/references/migrate-dev.md
- `prisma validate` --semantically_similar_to--> `prisma format`  [INFERRED] [semantically similar]
  .agents/skills/prisma-cli/references/validate.md → .agents/skills/prisma-cli/references/format.md
- `Relation Filters some every none is` --semantically_similar_to--> `Relation Filters in Relations`  [INFERRED] [semantically similar]
  .agents/skills/prisma-client-api/references/filters.md → .agents/skills/prisma-client-api/references/relations.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Prisma Migrate Workflow** — agents_skills_prisma_cli_references_migrate_dev_prisma_migrate_dev, agents_skills_prisma_cli_references_migrate_deploy_prisma_migrate_deploy, agents_skills_prisma_cli_references_migrate_status_prisma_migrate_status, agents_skills_prisma_cli_references_migrate_resolve_prisma_migrate_resolve, agents_skills_prisma_cli_references_migrate_diff_prisma_migrate_diff, agents_skills_prisma_cli_references_migrate_reset_prisma_migrate_reset [EXTRACTED 1.00]
- **Destructive Commands AI Safety Checkpoint** — agents_skills_prisma_cli_references_agent_safety_ai_safety_checkpoint, agents_skills_prisma_cli_skill_ai_safety_checkpoint, agents_skills_prisma_cli_references_migrate_reset_prisma_migrate_reset, agents_skills_prisma_cli_references_db_push_prisma_db_push, agents_skills_prisma_cli_references_mcp_prisma_mcp_server [EXTRACTED 1.00]
- **Local Development Workflow with Explicit Generate and Seed** — agents_skills_prisma_cli_references_dev_prisma_dev, agents_skills_prisma_cli_references_migrate_dev_prisma_migrate_dev, agents_skills_prisma_cli_references_generate_prisma_generate, agents_skills_prisma_cli_references_db_seed_prisma_db_seed, agents_skills_prisma_cli_references_studio_prisma_studio [INFERRED 0.85]
- **Prisma Client Query Flow** — agents_skills_prisma_client_api_skill_prismaclient, agents_skills_prisma_client_api_references_model_queries_read_operations, agents_skills_prisma_client_api_references_query_options_select, agents_skills_prisma_client_api_references_transactions_interactive [INFERRED 0.75]
- **Prisma Compute Deploy Workflow** — agents_skills_prisma_compute_skill_prisma_platform_cli, agents_skills_prisma_compute_references_app_deploy_cli_app_deploy, agents_skills_prisma_compute_references_compute_config_prisma_compute_ts, agents_skills_prisma_compute_references_frameworks_readiness_matrix [INFERRED 0.85]
- **Driver Adapter Transaction Protocol** — agents_skills_prisma_driver_adapter_implementation_skill_sqldriveradapterfactory, agents_skills_prisma_driver_adapter_implementation_skill_sqldriveradapter, agents_skills_prisma_driver_adapter_implementation_skill_transaction_interface, agents_skills_prisma_driver_adapter_implementation_skill_savepoint_hooks [EXTRACTED 1.00]
- **MongoDB v6 to Prisma 8 Migration Flow** — agents_skills_prisma_mongodb_upgrade_skill_doc, agents_skills_prisma_mongodb_upgrade_references_decision_stay_or_migrate_doc, agents_skills_prisma_mongodb_upgrade_references_schema_contract_mapping_doc, agents_skills_prisma_mongodb_upgrade_references_client_api_mapping_doc, agents_skills_prisma_mongodb_upgrade_references_migrations_mapping_doc, agents_skills_prisma_mongodb_upgrade_references_verify_cutover_checklist_doc [EXTRACTED 1.00]
- **Prisma 7 SQL Provider Setup Family** — agents_skills_prisma_orm_setup_references_v7_client_setup_doc, agents_skills_prisma_orm_setup_references_v7_postgresql_doc, agents_skills_prisma_orm_setup_references_v7_mysql_doc, agents_skills_prisma_orm_setup_references_v7_sqlite_doc, agents_skills_prisma_orm_setup_references_v7_sqlserver_doc, agents_skills_prisma_orm_setup_references_v7_cockroachdb_doc, agents_skills_prisma_orm_setup_references_v7_prisma_postgres_doc [EXTRACTED 1.00]
- **Prisma Postgres Provisioning and Operations Flow** — agents_skills_prisma_postgres_setup_skill_doc, agents_skills_prisma_postgres_setup_references_provisioning_doc, agents_skills_prisma_postgres_setup_references_vercel_marketplace_doc, agents_skills_prisma_postgres_setup_references_operations_doc, agents_skills_prisma_orm_setup_references_v7_prisma_postgres_doc [EXTRACTED 1.00]
- **Prisma v7 Migration Reference Set** — agents_skills_prisma_upgrade_v7_references_accelerate_users_accelerate_users_doc, agents_skills_prisma_upgrade_v7_references_driver_adapters_driver_adapters_doc, agents_skills_prisma_upgrade_v7_references_env_variables_env_variables_doc, agents_skills_prisma_upgrade_v7_references_esm_support_esm_support_doc, agents_skills_prisma_upgrade_v7_references_prisma_config_prisma_config_doc, agents_skills_prisma_upgrade_v7_references_removed_features_removed_features_doc, agents_skills_prisma_upgrade_v7_references_schema_changes_schema_changes_doc [EXTRACTED 1.00]
- **Prisma v7 Upgrade Flow** — agents_skills_prisma_upgrade_v7_references_schema_changes_prisma_client_default_generator, agents_skills_prisma_upgrade_v7_references_prisma_config_prisma_config_central, agents_skills_prisma_upgrade_v7_references_driver_adapters_adapter_pg, agents_skills_prisma_upgrade_v7_references_env_variables_explicit_env_loading_dotenv, agents_skills_prisma_upgrade_v7_references_esm_support_esm_first_default, agents_skills_prisma_upgrade_v7_skill_generated_entrypoints [INFERRED 0.85]
- **ONG White Label Phased Build** — todo_fase0_foundation, todo_fase1_internal_management, todo_fase2_public_showcase, todo_fase3_fundraising_no_online_payment [EXTRACTED 1.00]

## Communities (59 total, 28 thin omitted)

### Community 0 - "Autenticação e acesso a dados"
Cohesion: 0.08
Nodes (17): @nestjs/common, @nestjs/testing, PasswordService, base64Url(), SignTokenInput, TokenPayload, CurrentUser, Roles() (+9 more)

### Community 1 - "Campanhas e doações manuais"
Cohesion: 0.06
Nodes (9): class-validator, CampaignsController, CampaignRecord, CampaignsService, CampaignStats, CreateCampaignDto, CreateDonationDto, ListDonationsQueryDto (+1 more)

### Community 2 - "Gestão interna de animais"
Cohesion: 0.07
Nodes (6): AnimalsController, animalInclude, AnimalsService, CreateAnimalDto, ListAnimalsQueryDto, UpdateAnimalDto

### Community 3 - "Tenant por subdomínio"
Cohesion: 0.07
Nodes (9): extractTenantSlug(), isTenantExempt(), LOCAL_HOSTNAMES, TenantMiddleware, isKnownPrismaError(), CreateTenantDto, UpdateTenantDto, TenantController (+1 more)

### Community 4 - "Vitrine pública e adoção"
Cohesion: 0.07
Nodes (6): CreateAdoptionRequestDto, ListPublicAnimalsQueryDto, PublicController, buildWhatsAppUrl(), publicAnimalSelect, PublicService

### Community 5 - "Sponsors e padrinhos"
Cohesion: 0.09
Nodes (6): CurrentTenant, CreateSponsorDto, UpdateSponsorDto, SponsorsController, sponsorInclude, SponsorsService

### Community 6 - "Prisma Client API e adapters"
Cohesion: 0.06
Nodes (39): Client Methods, $extends() Extensions, satisfies Query Fragments, adapter Constructor Option, SQL Commenter Plugins (comments), PrismaClient Constructor, Filter Conditions and Operators, Logical Operators AND OR NOT (+31 more)

### Community 7 - "Composição de módulos da aplicação"
Cohesion: 0.06
Nodes (17): @nestjs/core, @nestjs/observe, AdoptionsModule, AnimalsModule, AppController, AppModule, ObserveInstrument, ObserveModule (+9 more)

### Community 8 - "Login e registro de usuários"
Cohesion: 0.08
Nodes (8): class-transformer, AuthController, AuthService, UserRecord, LoginDto, RegisterDto, TokenService, AuthGuard

### Community 9 - "Configuração do Prisma ORM 7"
Cohesion: 0.13
Nodes (34): AI Safety Checkpoint Reference, PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION, prisma complete, prisma db execute, prisma db pull, prisma db push, prisma db seed, prisma debug (+26 more)

### Community 10 - "Upgrade para Prisma v7"
Cohesion: 0.06
Nodes (25): Prisma Accelerate Users Reference, extension-accelerate withAccelerate, adapter-pg PrismaPg, Available Adapter Packages, Connection Pool Configuration, Driver Adapters Reference, env() Helper from prisma/config, Environment Variables Reference (+17 more)

### Community 11 - "Pedidos de adoção da equipe"
Cohesion: 0.12
Nodes (5): AdoptionsController, adoptionRequestInclude, AdoptionsService, ListAdoptionRequestsQueryDto, UpdateAdoptionStatusDto

### Community 12 - "Lares temporários"
Cohesion: 0.09
Nodes (4): @nestjs/mapped-types, CreateFosterHomeDto, UpdateFosterHomeDto, FosterHomesController

### Community 13 - "Gestão de usuários da ONG"
Cohesion: 0.09
Nodes (3): CreateUserDto, UpdateUserDto, UsersController

### Community 14 - "Prisma Compute e deploy"
Cohesion: 0.10
Nodes (24): app deploy Command, Branch Env and Database Scope, Prisma Platform CLI App Deploy, GitHub Push-to-Deploy, defineComputeConfig, Prisma Compute Config, Monorepo apps Config, prisma.compute.ts (+16 more)

### Community 15 - "Manifesto do projeto"
Cohesion: 0.07
Nodes (26): author, description, license, name, private, type, version, @nestjs/cli (+18 more)

### Community 16 - "Configuração do TypeScript"
Cohesion: 0.10
Nodes (20): compilerOptions, allowSyntheticDefaultImports, declaration, emitDecoratorMetadata, esModuleInterop, experimentalDecorators, incremental, isolatedModules (+12 more)

### Community 17 - "Dependências de desenvolvimento"
Cohesion: 0.11
Nodes (19): devDependencies, dotenv, jest, @nestjs/cli, @nestjs/mau, @nestjs/schematics, @nestjs/testing, oxlint (+11 more)

### Community 18 - "Setup do Prisma ORM"
Cohesion: 0.13
Nodes (16): CockroachDB Setup (Prisma 7), CockroachDB Provider With PostgreSQL Adapter, MySQL Setup (Prisma 7), PrismaMariaDb Adapter and connectionLimit, PlanetScale relationMode prisma, PostgreSQL Setup (Prisma 7), PostgreSQL PrismaPg Adapter Setup, Prisma Postgres With Prisma ORM 7 (+8 more)

### Community 19 - "Prisma Postgres provisionamento"
Cohesion: 0.15
Nodes (13): Prisma Console and Studio Operations, Console and Programmatic Operations, Management API SDK Token and OAuth Handling, Temporary Claimable create-db Databases, Standalone Provisioning, Provisioning Surfaces: Console, Platform CLI, MCP, Management API, v0 and Vercel Marketplace, Vercel Marketplace Native Integration Flow (+5 more)

### Community 20 - "Scripts npm do projeto"
Cohesion: 0.13
Nodes (15): scripts, build, deploy, format, lint, postinstall, start, start:debug (+7 more)

### Community 21 - "Dependências de produção"
Cohesion: 0.17
Nodes (12): dependencies, class-transformer, class-validator, @nestjs/common, @nestjs/core, @nestjs/mapped-types, @nestjs/observe, @nestjs/platform-express (+4 more)

### Community 22 - "Migração MongoDB para Prisma 8"
Cohesion: 0.24
Nodes (8): Aggregation Pipeline Builder, Prisma 8 Chained ORM API db.orm, Client API Mapping (v6 to Prisma 8), Schema Contract Mapping, prisma6Schema Bridge Without Porting, Scalar Mapping and Polymorphism Discriminator, Verify Cutover Checklist, Rehearsal, Index Parity, Validators, Read-Only Soak

### Community 23 - "Decisão ficar ou migrar MongoDB"
Cohesion: 0.22
Nodes (7): Blocker Checks: $transaction Grep and Server Floor, Decision: Stay or Migrate, Migrations Mapping (db push to Plan/Migrate/Verify/Sign), Prisma 8 Migration Lifecycle and Bootstrap db update, v6 MongoDB db push Only, No Prisma Migrate, Prisma MongoDB Upgrade Path, Migrate to Prisma 8 Early Access

### Community 24 - "Setup Prisma MongoDB e SQL"
Cohesion: 0.29
Nodes (7): Raw Driver Sessions and MongoClient Escape Hatch, MongoDB Setup (Prisma 6), v6 MongoDB _id ObjectId Requirement, Replica Set Transactions and db push (v6), Prisma Client Setup (Prisma 7 SQL), prisma-client Generator Explicit Output, SQL Driver Adapter and Single PrismaClient Instance

### Community 25 - "Configuração do lint"
Cohesion: 0.29
Nodes (6): env, node, rules, typescript/no-explicit-any, typescript/no-floating-promises, $schema

### Community 26 - "Configuração de build TypeScript"
Cohesion: 0.29
Nodes (6): ./tsconfig.json, compilerOptions, rootDir, exclude, extends, include

### Community 27 - "Configuração dos testes Jest"
Cohesion: 0.40
Nodes (3): { defineConfig }, { defineConfig }, jest

### Community 28 - "Configuração do Nest CLI"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 29 - "Generator prisma-client e schema"
Cohesion: 0.40
Nodes (5): CommonJS moduleFormat cjs, prisma-client Default Generator, prisma-client Generator, Phase 1 Internal Management Animal CRUD, Prisma Schema Tenant User Animals FosterHome Sponsors

### Community 33 - "Fundação multi-tenant e papéis"
Cohesion: 0.67
Nodes (3): ADMIN and MEMBER Roles, Phase 0 Foundation Prisma Tenant Auth, Tenant Isolation Query Filtering

## Knowledge Gaps
- **115 isolated node(s):** `@nestjs/platform-express`, `@prisma/client`, `reflect-metadata`, `rxjs`, `@nestjs/cli` (+110 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 398 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@nestjs/common` connect `Autenticação e acesso a dados` to `Campanhas e doações manuais`, `Gestão interna de animais`, `Tenant por subdomínio`, `Vitrine pública e adoção`, `Sponsors e padrinhos`, `Composição de módulos da aplicação`, `Login e registro de usuários`, `Pedidos de adoção da equipe`, `Manifesto do projeto`?**
  _High betweenness centrality (0.137) - this node is a cross-community bridge._
- **What connects `@nestjs/platform-express`, `@prisma/client`, `reflect-metadata` to the rest of the system?**
  _115 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Autenticação e acesso a dados` be split into smaller, more focused modules?**
  _Cohesion score 0.08028919330289193 - nodes in this community are weakly interconnected._
- **Why does `CurrentTenant` connect `Sponsors e padrinhos` to `Autenticação e acesso a dados`, `Campanhas e doações manuais`, `Gestão interna de animais`, `Vitrine pública e adoção`, `Pedidos de adoção da equipe`, `Lares temporários`, `Gestão de usuários da ONG`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `Campanhas e doações manuais` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._
- **Why does `devDependencies` connect `Dependências de desenvolvimento` to `Manifesto do projeto`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `Gestão interna de animais` be split into smaller, more focused modules?**
  _Cohesion score 0.07372549019607844 - nodes in this community are weakly interconnected._