# TODO — ONG White Label

## Decisões registradas

- As três frentes são importantes: gestão interna, vitrine pública e captação.
- Sem pagamentos online por enquanto.
- Cada ONG fica em um subdomínio próprio, pelo `slug` do tenant.
- A construção segue em fases sequenciais, da fundação para o público.
- Este arquivo deve ser atualizado conforme o progresso de cada item.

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

## Fora do escopo por enquanto

- [ ] Pagamento online, Pix automático e cobrança recorrente.
- [ ] Upload de fotos para armazenamento próprio.
- [ ] Notificações automáticas por e-mail ou WhatsApp.
- [ ] Termo de adoção digital com assinatura eletrônica.

## Registro de progresso

- 2026-12: Estrutura inicial criada, com schema, migrações e scaffolds de módulos.
- 2026-12: Decididas as três frentes, sem pagamentos online e com subdomínio por ONG.
- 2026-12: Fase 0 concluída — PrismaService ligado à aplicação, tenant resolvido pelo subdomínio com fallback para desenvolvimento local (header `x-tenant-slug`, `?tenant=` e `DEFAULT_TENANT_SLUG`), autenticação por ONG com papéis ADMIN e MEMBER, validação nos DTOs de entrada, UUIDs nos parâmetros de rota e unicidades de usuário por tenant.
- 2026-12: Fase 1 concluída — CRUD real de animais e lares temporários com isolamento por tenant, gestão de usuários da ONG restrita a ADMIN, status, vacina, castração, observações de saúde e fotos por URL no animal, vínculo com lar temporário e responsável, e painel com contagens por status e espécie.
- 2026-12: Fase 2 concluída — perfil público da ONG por subdomínio, vitrine apenas com animais disponíveis, busca e filtros por espécie/personalidade, página pública do animal com contato de WhatsApp, formulário de interesse com registro de pedido de adoção e aprovação/rejeição pela equipe (aprovar marca o animal como adotado); dados de quem demonstrou interesse nunca são expostos publicamente.
- 2026-12: Fase 3 concluída — sponsors e padrinhos no banco com cadastro manual pela equipe, valor mensal prometido e animal apadrinhado opcionais, mural público apenas com apoiadores que autorizaram, campanhas com meta pública e chave Pix exibida sem integração de pagamento, valores recebidos registrados manualmente e prestação de contas pública somente com totais por campanha.
