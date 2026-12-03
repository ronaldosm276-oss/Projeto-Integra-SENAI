# Limpar a demonstração para o backend

Este guia é para a etapa de troca da demonstração pela API. **Não limpe nem remova os dados durante o desenvolvimento atual.** Se `DemoDataService` continuar ativo, ele recria as coleções ao iniciar.

## No código

1. Implemente e confirme os endpoints e o contrato JSON com a equipe.
2. Troque cada service de demonstração por chamadas à API e configure `APP_CONFIG.useApi` e `apiBaseUrl`.
3. Confirme que telas e fluxos usam os services HTTP; remova o atalho de perfis debug e o botão de restaurar dados em `src/app/shared/navigation.config.ts`.
4. Quando não houver mais dependências, remova `src/app/shared/demo-seed.ts` e `src/app/shared/demo-data.service.ts`.

## No navegador

Na hora da troca, apague apenas os dados do ResiControl em cada navegador de desenvolvimento:

1. Abra as ferramentas do navegador → **Application/Aplicativo** → **Local Storage**.
2. Remova as chaves que começam com `resicontrol_demo_`.
3. Remova também as chaves legadas `gestao-residuos:v2:residuos`, `gestao-residuos:v2:armazenamentos` e `gestao-residuos:v2:lotes`, se existirem.
4. Recarregue a aplicação e entre pela autenticação da API.

Não use “limpar todo o armazenamento do site” se houver outros dados que queira preservar. Limpar o Local Storage antes de trocar os services não desativa o seed: a aplicação o grava novamente.
