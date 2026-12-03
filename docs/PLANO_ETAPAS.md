# ResiControl — Plano por etapas

Legenda: [x] feito · [ ] pendente · (?) conferir no `docs/SNAPSHOT_AUTOMATICO.txt`.
Prioridade: **P0** crítico · P1 · P2. Ordem sugerida: 3 → 4 (A,B,C,D) → 2 → 5, backend (6) em paralelo, depois 7 e 8.

## Etapa 0 — Documentos [x]
- [x] `docs/DADOS_FALSOS.txt`, `PROBLEMAS_TECNICOS.txt`, `POSSIBILIDADES.txt`, `REGRAS_DE_NEGOCIO.txt`, `HANDOFF_IA.md`, `PLANO_ETAPAS.md`.

## Etapa 1 — Fundação de dados e services [x] (?) (script `etapa1.ps1`; confirmar no snapshot e no build)
- [x] `shared/demo-seed.ts` (seed completo e coerente), `DemoDataService` v3 com helpers de saldo/vigência, `shared/app-config.ts`.
- [x] Services de D funcionais (negociação, mensagem, destinação), `UsuarioService`, `AnuncioService`.
- [x] Models `negociacao.model.ts` (`data_conclusao: string|null`, `NovaNegociacao`) e `anuncio.model.ts` (`NovoAnuncio`).
- [x] Marketplace esconde anúncio expirado (`anuncioVigente`).
- [ ] Confirmar `npm.cmd run build` verde e `npm.cmd test -- --watch=false`.

## Etapa 3 — Shell, acesso e navegação (P0)
Arquivos: `app.ts/html/css`, `app.routes.ts`, `component_A/a.routes.ts`, `shared/navigation.config.ts`, `shared/session.guard.ts`,
`shared/debug-session.service.ts`, `component_A/login/*`, novo `component_A/painel-admin/*`.
- [x] Criado `/admin/painel` com contagens globais de empresas, usuários, anúncios ativos e negociações.
- [x] `/admin/assinaturas` exibe texto simples e informa que a gestão de assinaturas é opcional; não há planos ou cobranças implementados.
- [x] `/admin/empresas` lista empresas e solicitações pendentes; administrador pode aprovar/recusar. Aprovação cria empresa e gestor no armazenamento demonstrativo (Etapa 4A).
- [ ] Login demonstrativo valida e-mail contra usuários ativos e abre sessão pelo perfil; senha é obrigatória no formulário, mas não é validada porque o seed não armazena senhas. **Não é autenticação real** e ainda falta decidir/implementar a senha demo única em `APP_CONFIG`. O modo "Testar site debug" permanece disponível sem flag.
- [ ] Marketplace: um único ponto de decisão (ex.: `data: { public: true }` na rota). Sugestão: exigir login; página inicial = login com link "Venha fazer parte!".
- [x] `enterAs` agora navega uma vez para a home definida em `HOME_BY_ROLE`.
- [x] Operador pode consultar armazenamentos em modo somente leitura.
- [ ] Centralizar a decisão de acesso público ao Marketplace; continua público.
- Pronto quando: cada perfil entra e cai na sua home sem 404; guard bloqueia o que não é do perfil.

**Checkpoint de 03/12/2026:** `npm.cmd run build -- --no-progress` passou depois das alterações de rota, painel e login. Não foi iniciado `ng serve` e não houve verificação visual. Os testes não foram executados nesta etapa.

**Atualização de 03/12/2026:** `/admin/assinaturas` agora tem uma página informativa para administrador; a gestão de assinaturas permanece opcional e não implementada. `npm.cmd run build -- --no-progress` passou após essa alteração.

**Atualização de 03/12/2026 — 4A parcial:** a listagem administrativa e o formulário de novo cadastro foram separados. A solicitação pública agora é persistida e pode ser aprovada/recusada pelo administrador. `npm.cmd run build -- --no-progress` passou. Não foram executados testes.

**Atualização de 03/12/2026 — solicitação pública:** `/solicitar-empresa` grava um pedido pendente sem senha. Em `/admin/empresas`, o administrador pode aprovar ou recusar; aprovação cria empresa e gestor e verifica CNPJ, CPF e e-mail duplicados. Build passou; testes não executados.

**Atualização de 03/12/2026 — usuários:** listagem, validação de CPF/e-mail, cadastro, edição e ativação/desativação passaram a usar `UsuarioService`. O service aplica escopo da sessão e não grava senha. Build passou; testes não executados.

**Atualização de 03/12/2026 — 4B:** a lista de lotes exibe saldo calculado; cadastro e edição validam resíduo ativo da própria empresa. Operadores podem consultar armazenamentos em modo somente leitura; escrita permanece restrita a gestores. Build passou; testes não executados.

**Atualização de 03/12/2026 — 4C parcial:** publicação, gestão dos próprios anúncios e abertura de negociação pelo detalhe estão ligadas aos services. Build passou; testes não executados.

**Atualização de 03/12/2026 — 4D:** telas de negociação, detalhes, mensagens e destinações conectadas aos services; itens, pagamentos, transições permitidas e registro de destinação estão disponíveis. Build passou; testes e verificação visual não executados.

**Atualização de 03/12/2026 — Etapa 2 parcial:** corrigidos os estilos desktop de ações em negociações, conversa e vínculos de destinação. Build passou; revisão visual ainda pendente.

## Etapa 4 — Fluxos de ponta a ponta (P0, CRÍTICO)
**4A Módulo A.** `usuarios.ts/html`: usar `UsuarioService` (`cpfJaCadastrado`, `emailJaCadastrado`), isolar por empresa, nunca exibir senha.
`empresas.ts`: admin lista/ativa/desativa em `/admin/empresas`; botão "Cadastrar uma nova empresa" abre `/admin/empresas/nova`, com cadastro de empresa + gestor na demonstração. Solicitação pública grava pedido pendente e admin aprova/recusa. `usuarios.ts/html` usa `UsuarioService` para listar, validar CPF/e-mail, criar, editar e alterar status; service limita gestor à própria empresa e não persiste senha. Falta validar o CRUD visualmente e testar.
**4B Módulo B.** [x] Mostrar saldo do lote (`saldoDoLote`) em `lote.html`; [x] operador só lê locais; foto obrigatória (já existe); lote só de resíduo ativo da empresa.
**4C Módulo C.** [x] Publicar via `AnuncioService.publicar`, com erros visíveis e limite de saldo livre. [x] Seção "Meus anúncios" usa `daEmpresa` e permite pausar, reativar e encerrar. [x] Detalhe permite ao gestor de outra empresa solicitar negociação com quantidade, valor e forma de pagamento via `NegociacaoService.criar`.
**4D Módulo D.** [x] `negociacoes.*`: ações por papel/status chamam `atualizarStatus` e exibem erro do service. [x] `detalhes.*`: lista itens/lotes, permite editar valor/pagamento (`definirPagamento`) e concluir. [x] `mensagens.*` usa `enviar` e exibe erro real. [x] `destinacoes.*`: formulário registra destinação a partir de negociação CONCLUÍDA (`registrar`). O momento adotado é após a conclusão, conforme suportado pelo service.
- Pronto quando: roteiro completo funciona na demo: publicar → solicitar → aceitar → conversar → concluir (saldo baixa) → registrar destinação; recusar/cancelar também.

## Etapa 2 — Design system único (P1)
Arquivos: `src/styles.css` (tokens já existem), novo `shared/ui/*` (alerta/feedback, badge de status, estado vazio, cabeçalho de página), `.css` de cada módulo.
- [x] Classes globais base já existem em `src/styles.css` para botões primário/secundário, campos, cards, badges, estado vazio e alertas; padronização dos módulos ainda pendente.
- [ ] Biblioteca de ícones SVG leve substituindo ♻ ⇄ ⌁ etc.
- [ ] Migrar módulo a módulo na ordem **B → C → D → A**, removendo CSS duplicado.
- [x] Corrigidos seletores de botões e vínculos do módulo D que só tinham estilo dentro de `@media`.
- [x] Primeira migração visual do módulo B para tokens e utilitários globais; resíduos, armazenamentos e lotes usam os mesmos estilos base de formulário, card, botões, badges e estados.
- [x] Módulo C começou a usar tokens compartilhados para cores de superfície, texto, bordas e ações em marketplace, publicação e detalhe; os estilos de layout próprios ainda existem.
- [ ] Operador no celular (360–430 px): campos grandes, foto, barra inferior (já existe).
- Cuidado: `angular.json` tem orçamento de CSS por componente (15 kB aviso / 18 kB erro).

## Etapa 5 — Dados falsos (P1)
- [x] Revisados relacionamentos e cenários do seed: empresas/usuários/locais/resíduos/lotes/anúncios/negociações/itens/mensagens/destinação têm vínculos consistentes e cobrem os estados principais da Etapa 4.
- [ ] Executar os fluxos da demo e conferir visualmente cada papel (inspeção reservada ao usuário); atualizar o seed e subir `DEMO_SEED_VERSION` somente se surgirem lacunas de dados.

**Atualização de 03/12/2026 — pontos 2 e 3:** revisão estática de cobertura do seed concluída sem lacunas relacionais que justifiquem alterar dados ou subir sua versão. Migração dos tokens globais avançou nos módulos B e C. Inspeção visual pertence ao usuário; testes não executados conforme solicitado. Módulos D e A e biblioteca de ícones seguem pendentes.

## Etapa 6 — Backend e banco (trilha paralela, com a equipe)
- [ ] Script SQL de ajustes (HANDOFF §7) **combinado com a equipe**; triggers/procedures.
- [ ] API: connection string por User Secrets (`ConnectionStrings:ResiControl`), CORS `http://localhost:4200`, Swagger, login com hash (BCrypt) + JWT, `[Authorize]` por perfil.
- [ ] Controllers com **DTOs** (nunca expor entidade/senha): Empresas, Usuários, Locais, Resíduos (+upload de imagem), Lotes, Anúncios, Negociações, Mensagens, Destinações.
- [ ] Contrato JSON acordado com o front **antes** de implementar.

## Etapa 7 — Troca demo → API (P1/P2)
- [ ] Ligar `APP_CONFIG.useApi` por service, **um módulo por vez** (A→B→C→D), testando cada fluxo.
- [ ] Interceptor JWT; 401 → login; mapeamento camelCase/snake_case na borda; upload de fotos pelo endpoint.
- [ ] Remover seed, `DemoDataService`, modo debug e botão de restaurar dados.
- Guia simples para a futura limpeza: `docs/LIMPAR_DEMONSTRACAO.md`. Não executar essa remoção enquanto a demonstração estiver em uso.

## Etapa 8 — Qualidade (P2)
- [x] Migrar as telas A que usavam diretivas antigas para `@if/@for`; D já usava blocos de controle. Estado de formulários/listas em A e coleções carregadas em D agora usam signals.
- [x] Remover `CommonModule` de A e D em favor de imports standalone de pipes e módulos realmente usados.
- [x] Services de A/D usam `@Injectable({ providedIn: 'root' })` de forma consistente.
- [x] Remover `modoDemonstrativoAtivo()` e seus usos em D sem remover `DemoDataService`, seed, persistência local ou demais dados demonstrativos.
- [ ] Testes mínimos úteis (saldo, ciclo de status, guard). Testes são secundários.
- [ ] Acessibilidade essencial; o resto em `docs/POSSIBILIDADES.txt`.

**Atualização de 03/12/2026 — Etapa 8 parcial:** templates A migrados para controle de fluxo por blocos; estado/coleções das telas A e D usam signals; imports standalone substituem `CommonModule`; helpers redundantes de modo demonstrativo foram removidos das telas/services D. O armazenamento e os dados da demonstração foram preservados. Build passou após os ajustes; testes não executados.

## Continuação independente de equipe/backend

- Consolidar os estilos dos módulos D e A e substituir os ícones textuais por SVGs.
- Completar e inspecionar a responsividade do operador; o botão de prévia mobile foi adicionado ao shell.
- Fazer revisão de acessibilidade essencial no frontend.
- Decidir se o Marketplace continua público ou passa a exigir login; é uma decisão de produto, sem dependência de API.
- Conferência visual dos fluxos e papéis da demonstração continua reservada ao usuário.
