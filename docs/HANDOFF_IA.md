# ResiControl — Handoff para a próxima IA

> Leia este arquivo inteiro antes de qualquer alteração. Depois leia `docs/PLANO_ETAPAS.md`
> (o que fazer) e `docs/SNAPSHOT_AUTOMATICO.txt` (o ESTADO REAL do disco; ele manda sobre qualquer afirmação daqui).
> Escrito em 03/12/2026. Idioma de trabalho: **português do Brasil**.

## 1. O que é o projeto

MVP funcional de **gestão de resíduos + marketplace entre empresas** (projeto integrador SENAI, equipe de devs
juniores). Empresas cadastram resíduos, geram lotes, anunciam lotes, outras empresas solicitam negociação,
conversam por chat, concluem e registram a destinação. **Prazo: funcional até dezembro/2026.**

- Front: Angular 22 (standalone components, Vitest). Pasta `src/app`.
- Back: ASP.NET Core net8 + EF Core/Pomelo MySQL (`BackEnd-Residuos`, **fora do que foi analisado aqui**; hoje só tem infra/scaffold, sem controllers de negócio).
- Banco: MySQL, schema `gestao_residuos_modelo` (tabelas listadas na seção 7).
- Hoje o front roda **100% em demonstração**: dados no `localStorage`, "fingindo" que o backend existe.

## 2. Como o dono quer trabalhar (IMPORTANTE)

1. Ele usa **PowerShell no Windows**. A IA entrega **apenas um arquivo `.ps1` por etapa**; ele roda e devolve o resultado.
2. Prefere **preservar o código existente** e **não quebrar a lógica**. Nada de reescrever módulos inteiros sem necessidade.
3. Equipe **júnior**: soluções simples, legíveis, comentários curtos em português.
4. Respostas objetivas. Não pedir confirmação de coisas já decididas (seção 9).
5. Ele tem limite de sessão com a IA: **entregue em etapas pequenas e verificáveis**.

### Convenção dos scripts .ps1 (reutilize)
- `param([string]$Raiz = '<pasta do projeto>', [switch]$SemBuild, [switch]$Testes)`; `$ErrorActionPreference='Stop'`.
- Verificar codificação no início: `if ('ção'.Length -ne 3) { throw ... }` (o .ps1 deve ser salvo em **UTF-8 com BOM**).
- Localizar a raiz (onde está `angular.json`); abortar se a estrutura não bater.
- Funções-padrão: `Salvar-Backup`, `Escrever-Arquivo rel conteudo` (grava **UTF-8 sem BOM**, faz backup do original),
  `Substituir-Texto rel antigo novo` (literal, **falha se o trecho não existir**, idempotente se o novo já estiver lá).
- Backup **fora do repositório**: `..\backup-<etapa>-<timestamp>\`.
- Conteúdo de arquivos via here-string **de aspas simples** (`@' ... '@`); nunca deixar `'@` no início de linha dentro do conteúdo.
- Build ao final: `npm.cmd run build 2>&1 | Tee-Object build.log` com `$ErrorActionPreference='Continue'` só nessa chamada (PS 5.1 trata stderr nativo como erro). Testes: `npm.cmd test -- --watch=false`.
- Preferir **editar camadas** (services, estilos globais, rotas) e só mexer em telas onde um fluxo está quebrado.

## 3. Mapa do código (`src/app`)

| Pasta | Responsável por | Observações |
|---|---|---|
| `component_A/` | Login, empresas (solicitação/cadastro/admin), usuários e painéis | Models camelCase. `EmpresaService` e `UsuarioService` usam Observable. A tela de usuários delega CRUD e escopo ao `UsuarioService`; senhas não são persistidas na demo. Telas com estilo antigo (`*ngIf`, `CommonModule`). |
| `component_B/` | Resíduos (com foto), armazenamentos (locais), lotes | Estilo novo (signals, `@if/@for`). Services usam `@Service()` e retornam `string \| null` (erro). `pagina-gestao` é só um outlet. |
| `component_C/` | Marketplace, detalhe do anúncio, publicar anúncio | Estilo novo. `AnuncioService` (Etapa 1). Formulário de publicar **ainda desabilitado**. |
| `component_D/` | Negociações, detalhes, mensagens, destinações | Models em **snake_case** (espelham o banco). Telas com estilo antigo. Services com Observable. |
| `shared/` | `DemoDataService`, `demo-seed.ts`, `app-config.ts`, sessão/guard/navegação | Camada de dados da demo e regras de saldo. |
| `app.*` | Shell (sidebar, menu mobile, `router-outlet`) | Navegação por perfil via `shared/navigation.config.ts`. |

Arquivos-chave: `app.routes.ts` (+ `component_X/x.routes.ts`), `shared/session.guard.ts` (`debugSessionGuard`, usa `data.roles`),
`shared/debug-session.service.ts` (sessão demo; `enterAs(role)`), `shared/navigation.config.ts` (menus e `HOME_BY_ROLE`).

## 4. Perfis e rotas

Perfis: `ADMINISTRADOR` (amplo, global), `GESTOR` (administra a própria empresa), `OPERADOR` (só cadastra resíduos com foto; no celular usa um app-site adaptado).

| Rota | Acesso hoje | Observação |
|---|---|---|
| `/login` | público | Só mostra erro; entrada real é pelo **"Testar site debug"** (menu lateral). |
| `/solicitar-empresa` | público | Formulário em 3 etapas; grava pedido pendente demonstrativo sem senha. |
| `/marketplace`, `/marketplace/anuncio/:id` | público (**decisão pendente**) | |
| `/marketplace/anuncios/novo` | GESTOR | |
| `/gestor/painel`, `/gestor/usuarios` | GESTOR | |
| `/admin/empresas`, `/admin/empresas/nova`, `/admin/usuarios`, `/admin/assinaturas` | ADMINISTRADOR | Empresas abre listagem e aprovação/recusa de pedidos; botão leva ao cadastro direto de empresa e gestor. Assinaturas tem apenas texto informativo; gestão é opcional. |
| `/gestao-residuos/residuos` | GESTOR, OPERADOR | |
| `/gestao-residuos/armazenamentos` | GESTOR (edição), OPERADOR (leitura) | |
| `/gestao-residuos/lotes` | GESTOR | |
| `/negociacoes`, `/negociacoes/:id`, `/negociacoes/:id/mensagens`, `/destinacoes` | GESTOR | |

Redirects: `''`→`/login`; `/cadastro-empresa`→`/admin/empresas`; `/painel`→`/gestor/painel`; `**`→`/404`.

## 5. Fluxo de negócio

operador cadastra **resíduo** (foto obrigatória) → gestor cria **lote** → gestor publica **anúncio** (pode ofertar parte do lote)
→ gestor de OUTRA empresa **solicita negociação** (itens = lotes/quantidades) → anunciante aceita/recusa → conclui (baixa saldo do lote)
→ registra **destinação** (momento exato ainda em decisão). Valor e forma de pagamento: definidos pelas duas partes, **apenas registrados** (sem pagamento real).

Ciclo de status da negociação (implementado em `NegociacaoService`):
`PENDENTE→ACEITA|RECUSADA` (anunciante) · `PENDENTE→CANCELADA` (solicitante) · `ACEITA→CONCLUIDA` (anunciante; exige forma de pagamento se valor>0; confere saldo) · `ACEITA→CANCELADA` (qualquer parte). Demais estados são finais.
Regras completas e marcação [IMPL]/[PEND] em `docs/REGRAS_DE_NEGOCIO.txt`.

## 6. Camada de dados da demo (`shared/`)

- `demo-seed.ts`: **todos os dados falsos** (3 empresas, 7 usuários, 5 locais, 7 resíduos+fotos SVG, 7 lotes, 7 anúncios, 5 negociações, mensagens, 1 destinação). Lista humana em `docs/DADOS_FALSOS.txt`.
- `DemoDataService` mantém `companyRequests` (`resicontrol_demo_company_requests`) para solicitações públicas demonstrativas; senhas não são persistidas.
- `DemoDataService`: lê o seed, persiste no `localStorage` (chaves `resicontrol_demo_*`), `collection(nome)`, `save(nome, valor)`, `nextId(nome)`, `restoreSeed()`.
  Subir `DEMO_SEED_VERSION` faz os dados antigos do navegador virarem backup e recarrega o seed.
- Helpers de regra (**usar sempre**, não reimplementar nas telas):
  `anuncioVigente`, `saldoDoLote` (inicial − itens de negociações CONCLUÍDAS), `disponivelNoAnuncio`, `quantidadeLivreParaAnunciar`,
  `negotiationCompanies` (vendedor/comprador), `companyForListing`, `wasteForListing`, `lotsForCompany`, `wastesForCompany`, `hojeLocal`.
- `app-config.ts`: `APP_CONFIG.useApi` (false). Plano: cada service troca para `HttpClient` quando `true`.
- Cadeia de propriedade: `anuncio → lote → resíduo → usuário → empresa`. Anúncio **não** tem `id_empresa`.

### Services já com regra de negócio (Etapa 1) — as telas ainda NÃO os usam
- `component_D/services/negociacao.service.ts`: `listar`, `buscarPorId`, `itens`, `criar(NovaNegociacao)`, `definirPagamento`, `atualizarStatus`. Escopo por empresa da sessão.
- `component_D/services/mensagem.service.ts`: `listarPorNegociacao`, `enviar` (só participantes).
- `component_D/services/destinacao.service.ts`: `listar`, `buscarPorId`, `registrar(dados, idsNegociacoes)`.
- Telas D conectadas aos services: lista com transições autorizadas; detalhes com itens, pagamento e conclusão; chat com envio e erros do service; formulário de destinação após negociação concluída.
- `component_C/services/anuncio.service.ts`: signals `anuncios/vigentes/daEmpresa`, `publicar(NovoAnuncio): string|null`, `alterarStatus`, `disponivel`.
- `component_A/services/usuario.service.ts`: listagem com escopo, busca, validação de CPF/e-mail, cadastro, edição e alteração de status. Senhas não são persistidas na demo.
- `modoDemonstrativoAtivo()` nos 3 services de D agora retorna `true` (**legado**; telas ainda perguntam; remover na Etapa 8).
- Erros: services de D devolvem `Observable` que falha com `Error(mensagem)`; B/C devolvem `string | null`. **Siga o padrão de cada módulo.**

## 7. Banco de dados (schema `gestao_residuos_modelo`)

Tabelas: `empresas`, `usuarios` (cargo ENUM ADMINISTRADOR/GESTOR/OPERADOR; email e cpf únicos; `id_empresa` obrigatório), `locais_armazenamento`,
`residuos` (→usuario, →local; classificacao ENUM PERIGOSO/NAO_PERIGOSO/NAO_CLASSIFICADO; unidade_medida ENUM kg/t/L/m3/unidade),
`lotes_residuos` (quantidade_inicial DECIMAL(10,2); status_reaproveitamento ENUM PENDENTE/ELEGIVEL/NAO_ELEGIVEL), `imagens` (→residuo e/ou →lote, CHECK ao menos um),
`anuncios` (status ATIVO/PAUSADO/ENCERRADO; modalidade VENDA/DOAÇÃO/TROCA), `negociacoes`, `itens_negociacao`, `destinacoes`, `destinacoes_negociacoes`, `mensagens`.
Ainda **faltam**: controllers, triggers, procedures (backend).

Ajustes de schema identificados (alinhar com a equipe de backend; **não alterar sem combinar**):
1. `negociacoes.data_conclusao` é NOT NULL, mas pendente não tem conclusão → deve aceitar NULL (o model do front já usa `string | null`).
2. Precisões diferentes: `quantidade_solicitada` (12,3) × `itens_negociacao.quantidade` (10,2).
3. `usuarios.id_empresa` obrigatório: ADMINISTRADOR precisa de "empresa da plataforma" (hoje no seed o admin id 99 está na empresa 1).
4. Sem coluna de saldo do lote: saldo é **calculado**.
5. `mensagens` sem charset/collation. `ativo` é `bool?` no C# e NOT NULL no SQL.
6. Triggers/procedures desejadas: impedir auto-negociação, validar saldo, baixar saldo ao concluir, expirar anúncios.

## 8. Padrões e armadilhas

- `tsconfig` **não é estrito** (sem `strict`), mas escreva código compatível com strict. Build deve passar sem erros.
- Não renomear campos de model para "padronizar" (A/B/C camelCase, D snake_case). O mapeamento será feito na borda do service quando a API existir.
- `@Service()` em B compila; só é inconsistente com `@Injectable` (padronizar na Etapa 8).
- Correção de CSS do D aplicada: botões de detalhes/mensagens, bloco de conversa e vínculo de destinação agora têm estilo base no desktop; as regras responsivas continuam nas media queries.
- `DebugSessionService.enterAs` chama `navigateByUrl` duas vezes.
- `Usuarios` (A) mantém cópia própria da lista e persiste sozinho; migrar para `UsuarioService` com cuidado.
- Windows: usar `npm.cmd`. Arquivos podem ter BOM/CRLF; `ReadAllText` lida com BOM.
- Não commitar segredos; não inventar endpoints da API; não mexer em `BackEnd-Residuos` sem pedido.
- `Substituir-Texto` exige trecho exato: leia o arquivo antes (peça ao dono o conteúdo atual se não tiver certeza).

## 9. Decisões do dono (não perguntar de novo)

Resolvidas: MVP com backend; funcional até dezembro; preservar código; perfis A/G/O como acima; empresa **não** negocia consigo mesma;
anúncio expirado some; anúncio pode ofertar parte do lote; saldo baixa ao concluir; negociação com vários lotes; pagamento só registrado;
cadastro de empresa com aprovação do admin; senha com hash no backend; dados falsos + documento para apagar (feito);
design único em CSS; trocar ícones de texto por biblioteca é aceito; padronizar feedback; migrar para Angular moderno; testes são secundários;
`possibilidades` (acessibilidade etc.) em arquivo texto (feito); manter "Testar site debug" e menu do gestor por enquanto;
negociações/mensagens devem funcionar (ou estar prontas p/ backend); fluxos de publicar anúncio e solicitar negociação **devem existir**;
operador no celular usa app-site adaptado; **maior dor: fluxos que não funcionam (crítico)**.

Em aberto (implementar como "interruptor", sem travar): marketplace público ou só logado; evolução da área de assinaturas (a tela atual é apenas informativa; a gestão é opcional);
momento da destinação; solicitar empresa (deixar pronto o necessário); autenticação JWT (incerto); operador ler armazenamentos;
`preco` do anúncio = total ou por unidade (seed assume **total**).

## 10. Regras para você (IA)

1. Rode/peça o `SNAPSHOT_AUTOMATICO.txt` (script `handoff.ps1`) e confira o estado antes de planejar.
2. Uma etapa por script. Ao final de cada etapa: atualize os checkboxes em `docs/PLANO_ETAPAS.md` e `docs/PROBLEMAS_TECNICOS.txt`, e registre dados falsos novos em `docs/DADOS_FALSOS.txt`.
3. Use os helpers de regra de `DemoDataService` e os services; **não** duplique regra de negócio em componentes.
4. Toda mudança precisa manter `npm.cmd run build` passando.
5. Se a etapa for grande, divida em dois scripts.
