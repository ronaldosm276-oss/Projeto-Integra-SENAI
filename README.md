# ResPro - Sistema de Gestão de Resíduos Industriais | Front-end

## Sobre o projeto

O ResPro é um sistema desenvolvido como Projeto Integrador do curso de Programador Full Stack do SENAI, com o objetivo de facilitar a gestão, comercialização e destinação de resíduos industriais.

A plataforma permite que empresas gerenciem seus resíduos e negociem materiais que podem ser reaproveitados por outras empresas, contribuindo para a sustentabilidade e a economia circular.

O front-end é responsável pela interface do sistema, interação com os usuários e comunicação com a API desenvolvida no back-end.

## Funcionalidades previstas

- Cadastro e gerenciamento de empresas e usuários;
- Autenticação e controle de acesso por cargo;
- Cadastro e gerenciamento de resíduos;
- Gerenciamento de lotes e locais de armazenamento;
- Marketplace para venda, doação e troca de resíduos;
- Gerenciamento de anúncios e imagens;
- Negociações entre empresas;
- Troca de mensagens durante as negociações;
- Registro e acompanhamento de destinações;
- Painéis administrativos e de gestão.

## Tecnologias utilizadas

### Front-end

- Angular
- TypeScript
- JavaScript
- HTML
- CSS

### Integração com o back-end

- API REST
- HTTP Client
- JSON
- RxJS

### Ferramentas

- Git e GitHub
- Visual Studio Code
- Angular CLI
- Node.js
- NPM
- Swagger

## Divisão do projeto

| Integrante | Módulo | Responsabilidades |
|---|---|---|
| Nicollas | A — Sistema e usuários | Telas de login, cadastro de empresas, gerenciamento de usuários e controle de acesso. |
| Hélio | B — Gestão de resíduos | Interfaces de gerenciamento de resíduos, lotes e locais de armazenamento. |
| Ronaldo | C — Marketplace | Interfaces de anúncios, ofertas, imagens, buscas e filtros do marketplace. |
| Guilherme | D — Negociações e integração | Interfaces de negociações, detalhes, mensagens, destinações, estruturação do projeto, padronização do código e integração dos módulos. |

### Responsabilidades adicionais — Guilherme

Além do desenvolvimento do módulo D, Guilherme atua nas seguintes atividades:

- Planejamento e estruturação geral do sistema;
- Organização da arquitetura inicial do front-end e do back-end;
- Modelagem e organização do banco de dados;
- Revisão das entidades, atributos e relacionamentos;
- Organização e padronização das pastas do Angular;
- Integração dos componentes desenvolvidos pelos integrantes;
- Configuração e organização das rotas do sistema;
- Desenvolvimento da estrutura inicial da página principal;
- Padronização dos Models e Services do front-end;
- Preparação dos Services para comunicação com a API REST;
- Remoção de dependências de dados fictícios e LocalStorage para integração com o banco de dados;
- Configuração inicial do back-end e do Entity Framework Core;
- Configuração da conexão com o MySQL, Swagger e CORS;
- Criação das constantes compartilhadas no back-end;
- Preparação dos scripts SQL e dos dados de teste;
- Organização dos repositórios e branches no GitHub;
- Identificação e correção de inconsistências entre os módulos;
- Elaboração da documentação técnica e das instruções de desenvolvimento;
- Integração entre front-end, back-end e banco de dados.

## Estrutura do front-end

- **component_A:** sistema e usuários.
- **component_B:** gestão de resíduos.
- **component_C:** marketplace.
- **component_D:** negociações.
- **shared:** recursos compartilhados entre os módulos.
- **environments:** configurações de comunicação com a API.
- **app.routes.ts:** configuração das rotas principais.
- **app.config.ts:** configurações gerais da aplicação.
- **app.html:** estrutura principal de renderização dos componentes.

Cada módulo é organizado de acordo com suas funcionalidades, mantendo seus componentes, Models, Services e rotas separados para facilitar o desenvolvimento e a manutenção.

## Como executar o front-end

Certifique-se de possuir o Node.js e o Angular CLI instalados.

Instale as dependências do projeto:

```bash
npm install
```

Execute a aplicação:

```bash
ng serve
```

Acesse:

http://localhost:4200


## Integração com o back-end

A comunicação entre o front-end e o back-end é realizada por meio de uma API REST, utilizando requisições HTTP e dados no formato JSON.

Os Services utilizam `environment.apiUrl` (`/api`) como endereço base. Durante o desenvolvimento, o `proxy.conf.json` encaminha as chamadas para `https://localhost:7077`; execute a API no perfil HTTPS do Visual Studio e inicie o Angular com `npm start` ou `ng serve`.

O interceptor adiciona o token JWT às chamadas autenticadas. As imagens retornadas pela API usam a rota `/api/imagens/...` e também passam pelo proxy no desenvolvimento.

## Organização do desenvolvimento

Cada integrante deverá desenvolver suas funcionalidades na branch correspondente ao seu módulo.

A branch principal é responsável por armazenar a estrutura compartilhada e as funcionalidades integradas.

Alterações em rotas principais, configurações gerais, estruturas compartilhadas e contratos de comunicação com a API deverão ser comunicadas aos demais integrantes.

O objetivo é garantir que os módulos sejam desenvolvidos de maneira organizada, evitando incompatibilidades durante a integração.

## Repositório do back-end

[ResPro — Back-end](https://github.com/Guilherme-Anthony02/Projeto-Integra-SENAI-BackEnd)

## Status do projeto

Em desenvolvimento. Estrutura inicial do front-end organizada, com implementação das interfaces, integração dos módulos e comunicação com a API em andamento.

---

Projeto Integrador - SENAI | Programador Full Stack | 2026
