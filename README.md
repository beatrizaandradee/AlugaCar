# 🏷️ AlugaCar — Sistema Web de Aluguel de Automóveis 🚗

<p align="center">
  <img src="public/img/favicon.svg" alt="Logo AlugaCar" width="96">
</p>

> **Trabalho Prático 2 — Aplicação Final** · Engenharia de Software · PUC Minas
> Sistema web para apoiar a gestão de pedidos de aluguel de automóveis: cadastro de clientes, agentes (empresas e bancos) e automóveis, criação e acompanhamento de pedidos, **avaliação financeira** por agentes e **contratos de crédito** concedidos por bancos.

---

## 🚧 Status do Projeto

![Status](https://img.shields.io/badge/status-concluído%20(Sprint%203)-brightgreen)
![Node.js](https://img.shields.io/badge/Node.js-≥18.18-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.21-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-8-880000?logo=mongoose&logoColor=white)
![EJS](https://img.shields.io/badge/Views-EJS-B4CA65)
![Arquitetura](https://img.shields.io/badge/arquitetura-MVC-blue)
![Testes](https://img.shields.io/badge/testes-18%20passando-success)
![Docker](https://img.shields.io/badge/Docker-compose-2496ED?logo=docker&logoColor=white)
![Licença](https://img.shields.io/badge/licença-MIT-yellow)
![Repo size](https://img.shields.io/github/repo-size/beatrizaandradee/AlugaCar)
![Último commit](https://img.shields.io/github/last-commit/beatrizaandradee/AlugaCar)

---

## 📚 Índice

1. [Links Úteis](#-links-úteis)
2. [Sobre o Projeto](#-sobre-o-projeto)
3. [Funcionalidades Principais](#-funcionalidades-principais)
4. [Tecnologias Utilizadas](#-tecnologias-utilizadas)
5. [Arquitetura](#-arquitetura)
6. [Modelagem UML](#-modelagem-uml)
7. [Instalação e Execução](#-instalação-e-execução)
8. [Deploy](#-deploy)
9. [Estrutura de Pastas](#-estrutura-de-pastas)
10. [Demonstração](#-demonstração)
11. [Testes](#-testes)
12. [Funcionalidades Implementadas e Pendências](#-funcionalidades-implementadas-e-pendências)
13. [Documentações Utilizadas](#-documentações-utilizadas)
14. [Autores](#-autores)
15. [Contribuição](#-contribuição)
16. [Agradecimentos](#-agradecimentos)
17. [Licença](#-licença)

---

## 🔗 Links Úteis

| Recurso | Link |
|---|---|
| 📄 Histórias de usuário | [`docs/historias-de-usuario.md`](docs/historias-de-usuario.md) |
| 🔄 Evolução dos modelos entre as sprints | [`docs/evolucao-dos-modelos.md`](docs/evolucao-dos-modelos.md) |
| 🧭 Rastreabilidade requisitos → UML → código | [`docs/rastreabilidade.md`](docs/rastreabilidade.md) |
| 🧩 Diagramas (imagens e fontes) | [`docs/diagramas/`](docs/diagramas/) |
| 🎤 Roteiro da apresentação | [`docs/roteiro-apresentacao.md`](docs/roteiro-apresentacao.md) |
| 🌐 Aplicação (local) | `http://localhost:3000` |

---

## 📝 Sobre o Projeto

Locadoras e bancos precisam analisar a capacidade financeira de quem solicita um aluguel antes de liberar o veículo. Sem um sistema, essa análise fica espalhada em e-mails e planilhas, o cliente não sabe em que etapa está o seu pedido e não há registro de **quem** aprovou **o quê** e **por quê**.

O **AlugaCar** centraliza esse processo:

- o **Cliente** se cadastra (com até 3 vínculos empregatícios e rendimentos), escolhe um automóvel e um período, envia o pedido e acompanha cada mudança de status;
- o **Agente** — que representa uma **Empresa** ou um **Banco** — consulta a fila de pedidos pendentes, vê a renda declarada e um indicador de comprometimento de renda, e registra o **parecer** (aprovado/reprovado) com justificativa;
- o **Banco** pode ainda associar um **contrato de crédito** ao pedido aprovado, com simulação de parcelas.

### Perfis de usuário

| Perfil | Responsabilidades |
|---|---|
| **Cliente** | Realiza o próprio cadastro; cria, consulta, edita, cancela e confirma os **próprios** pedidos; cadastra automóveis de sua propriedade. |
| **Agente — Empresa** | Mantém clientes e automóveis, consulta pedidos pendentes, realiza a avaliação financeira e finaliza aluguéis. |
| **Agente — Banco** | Tudo o que a empresa faz **+** concede e gerencia contratos de crédito. |

> O acesso exige cadastro prévio. O **perfil** de cada usuário determina as operações disponíveis (menu, rotas e regras no servidor). Não há painel administrativo (opcional pelo enunciado).

### Status do pedido

| Status | Significado |
|---|---|
| 🟡 **Em análise** | Pedido criado pelo cliente e aguardando avaliação. |
| 🟢 **Aprovado** | Pedido aprovado financeiramente pelo agente. |
| 🔴 **Reprovado** | Pedido recusado na análise financeira. |
| ⚪ **Cancelado** | Pedido cancelado pelo cliente. |
| 🔵 **Contrato em execução** | Pedido aprovado e confirmado pelo cliente para execução do contrato. |
| 🟣 **Finalizado** *(status adicional)* | Aluguel encerrado e veículo devolvido (registrado por um agente). |

As transições permitidas estão no [diagrama de estados](docs/diagramas/final/estados-pedido.png) e implementadas em [`src/domain/statusPedido.js`](src/domain/statusPedido.js).

### Dados mínimos definidos para o Agente (item 4.3)

| Campo | Obrigatório | Observação |
|---|---|---|
| Tipo | ✅ | `EMPRESA` ou `BANCO` |
| Nome fantasia | ✅ | Exibido na interface |
| Razão social | ✅ | |
| CNPJ | ✅ | Validado pelos dígitos verificadores e único |
| E-mail | ✅ | Login, único |
| Endereço | ✅ | Logradouro, número, complemento, bairro, cidade, UF e CEP |
| Telefone, responsável | — | Contato do analista |
| Código do banco (COMPE) | — | Apenas para bancos (3 dígitos) |

---

## ✨ Funcionalidades Principais

**Obrigatórias**
- 🔐 **Autenticação e autorização por perfil** — cadastro prévio, login com senha em hash (bcrypt), sessões persistidas no MongoDB.
- 👤 **CRUD de clientes** — nome, CPF, RG, endereço, profissão e até **3** entidades empregadoras com rendimentos.
- 🚗 **CRUD de automóveis** — marca, modelo, ano, placa, matrícula (RENAVAM) e proprietário atual (cliente, empresa ou banco).
- 🏢 **CRUD de agentes** — empresas e bancos, com dados mínimos documentados acima.
- 📝 **Pedidos de aluguel** — o cliente cria, consulta, edita e cancela **somente os próprios** pedidos.
- 📊 **Consulta de status e histórico** — linha do tempo com data, autor e descrição de cada mudança.
- ✅ **Avaliação financeira** — fila de pendentes; registro de agente, data, parecer e justificativa; status atualizado automaticamente.
- 💳 **Contratos de crédito** — concedidos apenas por agentes do tipo **Banco** (valor financiado, prazo, juros, parcela e situação).

**Adicionais (para além do enunciado)**
- 🧮 **Índice de comprometimento de renda** na tela de avaliação, como apoio à decisão do agente.
- 📅 **Controle de disponibilidade** — o mesmo carro não pode ter aluguéis aprovados/em execução sobrepostos.
- 🔁 **Máquina de estados** do pedido + status adicional **Finalizado** + **confirmação** do pedido aprovado pelo cliente.
- 💰 **Estimativa do valor** em tempo real no pedido e **simulação de parcelas** (Sistema Price) no crédito.
- 🛡️ **Segurança**: proteção **CSRF**, regeneração de sessão no login, cabeçalhos HTTP de segurança, escape de HTML nas views (XSS), mensagens de login genéricas.
- 🔒 **Concorrência otimista**: dois agentes não sobrescrevem a avaliação um do outro.
- ✔️ Validação de **CPF, CNPJ, placa (antiga e Mercosul) e RENAVAM** pelos dígitos verificadores.
- 📈 **Painéis** por perfil (indicadores, fila de análise, carteira de crédito do banco).
- 🐳 **Docker Compose** (app + MongoDB) e **seed** com dados de todos os status.
- 🧪 **18 testes unitários** das regras de negócio (`node:test`, sem dependências).
- 🎨 Interface responsiva, com CSS e ícones **próprios** (sem CDN — funciona offline).

---

## 🛠 Tecnologias Utilizadas

### Back-end
| Tecnologia | Uso |
|---|---|
| [Node.js](https://nodejs.org/) ≥ 18.18 | Ambiente de execução |
| [Express 4](https://expressjs.com/) | Servidor HTTP, rotas REST e middlewares |
| [MongoDB 7](https://www.mongodb.com/) | Banco de dados orientado a documentos |
| [Mongoose 8](https://mongoosejs.com/) | ODM: schemas, validações, *discriminators* (herança), *populate* |
| [express-session](https://github.com/expressjs/session) + [connect-mongo](https://github.com/jdesboeufs/connect-mongo) | Sessões persistidas na coleção `sessoes` |
| [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | Hash de senhas |
| [method-override](https://github.com/expressjs/method-override) | `PUT`/`DELETE` a partir de formulários HTML |
| [dotenv](https://github.com/motdotla/dotenv) | Variáveis de ambiente |

### Front-end
| Tecnologia | Uso |
|---|---|
| [EJS](https://ejs.co/) | Views renderizadas no servidor (camada V do MVC) |
| HTML5 + CSS3 próprio | Layout responsivo, sem frameworks externos |
| JavaScript (vanilla) | Melhorias progressivas: máscaras, vínculos dinâmicos, estimativas |
| [Lucide Icons](https://lucide.dev/) | Ícones (sprite SVG local) |

### Infraestrutura, testes e modelagem
| Tecnologia | Uso |
|---|---|
| Docker / Docker Compose | Subir MongoDB + aplicação |
| `node:test` | Testes unitários nativos do Node.js |
| Mermaid · Graphviz · Python | Diagramas UML versionados como código (`docs/diagramas/fontes`) |
| Git + GitHub | Versionamento |

---

## 🏗 Arquitetura

O sistema segue o padrão **MVC** com duas camadas auxiliares que mantêm os controllers enxutos:

```
Navegador ──HTTP──► Express ─► Middlewares (sessão · flash · CSRF · auth/perfil)
                                   │
                                   ▼
                              Routes (REST)
                                   │
                                   ▼
                          Controllers  (C) ──render──► Views EJS (V)
                                   │
                                   ▼
                             Services  ── regras que acessam o banco
                              │      │
                              ▼      ▼
                      Models (M)   Domain ── regras puras: máquina de estados,
                      Mongoose        validações de CPF/CNPJ/placa, cálculos
                              │
                              ▼
                           MongoDB
```

| Camada | Pasta | Responsabilidade |
|---|---|---|
| **Model** | `src/models` | Schemas Mongoose, validações de campo, virtuals (`valorTotal`, `rendaTotal`), herança Usuario → Cliente/Agente |
| **View** | `src/views` | Templates EJS + *partials* reutilizáveis |
| **Controller** | `src/controllers` | Recebe a requisição, chama o service, decide entre render/redirect e mensagens |
| Service | `src/services` | Casos de uso com acesso a dados (permissões, disponibilidade, transições) |
| Domain | `src/domain` | Regras de negócio puras e testáveis, enumerações e erros de domínio |
| Middlewares | `src/middlewares` | Autenticação, autorização por perfil, CSRF, flash e tratamento de erros |

### Modelo de dados (MongoDB)

| Coleção | Conteúdo |
|---|---|
| `usuarios` | Clientes e agentes (campo discriminador `perfil`); endereço e vínculos **embutidos** |
| `automoveis` | Veículos e referência ao proprietário atual |
| `pedidos` | Pedidos com **avaliação** e **histórico** embutidos |
| `contratos_credito` | Contratos (índice único por pedido) |
| `sessoes` | Sessões de login |

Decisões de modelagem: dados lidos sempre junto com o "pai" (endereço, vínculos, avaliação, histórico) são **embutidos**; entidades com ciclo de vida próprio (automóvel, contrato) são **referenciadas**. Detalhes no [diagrama do modelo de dados](docs/diagramas/final/modelo-dados.png).

---

## 🧩 Modelagem UML

Todos os diagramas estão em [`docs/diagramas/`](docs/diagramas/) em PNG e SVG, organizados por sprint, com as **fontes editáveis** em [`docs/diagramas/fontes/`](docs/diagramas/fontes/) (regenerar com `docs/diagramas/gerar.sh`). As mudanças entre as versões estão explicadas em [`docs/evolucao-dos-modelos.md`](docs/evolucao-dos-modelos.md).

| Diagrama de Casos de Uso | Diagrama de Classes |
|:---:|:---:|
| <img src="docs/diagramas/final/casos-de-uso.png" width="420"> | <img src="docs/diagramas/final/classes.png" width="420"> |
| **Diagrama de Pacotes** | **Diagrama de Componentes** |
| <img src="docs/diagramas/final/pacotes.png" width="420"> | <img src="docs/diagramas/final/componentes.png" width="420"> |
| **Diagrama de Estados do Pedido** | **Sequência — Avaliação financeira** |
| <img src="docs/diagramas/final/estados-pedido.png" width="420"> | <img src="docs/diagramas/final/sequencia-avaliacao.png" width="420"> |

### Evidências de evolução entre as sprints

| | Sprint 1 — Modelagem | Sprint 2 — Revisão | Sprint 3 — Final |
|---|---|---|---|
| Casos de uso | [v1](docs/diagramas/sprint1/casos-de-uso.png) | [v2](docs/diagramas/sprint2/casos-de-uso.png) | [final](docs/diagramas/final/casos-de-uso.png) |
| Classes | [v1](docs/diagramas/sprint1/classes.png) | [v2](docs/diagramas/sprint2/classes.png) | [final](docs/diagramas/final/classes.png) |
| Pacotes | [v1](docs/diagramas/sprint1/pacotes.png) | [v2](docs/diagramas/sprint2/pacotes.png) | [final](docs/diagramas/final/pacotes.png) |
| Componentes | — | [v1](docs/diagramas/sprint2/componentes.png) | [final](docs/diagramas/final/componentes.png) |
| Estados, sequência, modelo de dados | — | — | [estados](docs/diagramas/final/estados-pedido.png) · [seq. avaliação](docs/diagramas/final/sequencia-avaliacao.png) · [seq. pedido](docs/diagramas/final/sequencia-criar-pedido.png) · [dados](docs/diagramas/final/modelo-dados.png) |

Histórias de usuário (perfis Cliente e Agente, com critérios de aceitação): [`docs/historias-de-usuario.md`](docs/historias-de-usuario.md).

---

## 🔧 Instalação e Execução

### Pré-requisitos
- [Node.js](https://nodejs.org/) **18.18 ou superior** (recomendado 20 LTS) e npm
- **MongoDB** 6+ em execução — local, via Docker **ou** [MongoDB Atlas](https://www.mongodb.com/atlas) (gratuito)
- Git

### Variáveis de ambiente
Copie o arquivo de exemplo e ajuste se necessário:

```bash
cp .env.example .env
```

| Variável | Padrão | Descrição |
|---|---|---|
| `PORT` | `3000` | Porta HTTP |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/alugacar` | Conexão com o MongoDB (local, Docker ou Atlas) |
| `SESSION_SECRET` | — | Segredo do cookie de sessão (use um valor longo e aleatório) |
| `NODE_ENV` | `development` | `production` ativa cookie `secure` |

### Opção A — Execução local

```bash
# 1. Clonar o repositório
git clone https://github.com/beatrizaandradee/AlugaCar.git
cd AlugaCar

# 2. Instalar as dependências
npm install

# 3. (Opcional) subir apenas o MongoDB com Docker
docker run -d --name alugacar-mongo -p 27017:27017 mongo:7

# 4. Popular o banco com dados de exemplo
npm run seed

# 5. Iniciar a aplicação
npm start          # ou: npm run dev (recarrega ao salvar, com nodemon)
```

Acesse **http://localhost:3000**.

### Opção B — Docker Compose (app + MongoDB)

```bash
docker compose up -d --build
docker compose exec app npm run seed
```

### 🔑 Dados de exemplo (após `npm run seed`)

Senha de **todos** os usuários: `123456`

| Perfil | E-mail | Observação |
|---|---|---|
| Cliente | `ana@email.com` | 2 vínculos; pedidos em análise, aprovado e finalizado |
| Cliente | `bruno@email.com` | 1 vínculo; pedido em análise e reprovado |
| Cliente | `carla@email.com` | 3 vínculos (máximo); contrato em execução com crédito |
| Cliente | `daniel@email.com` | Sem vínculos; pedido em análise |
| Agente — Empresa | `analise@locamais.com.br` | LocaMais Veículos |
| Agente — Banco | `credito@bancohorizonte.com.br` | Banco Horizonte (concedeu 1 contrato) |
| Agente — Banco | `analise@bancoaurora.com.br` | Banco Aurora |

O seed cria 4 clientes, 3 agentes, 7 automóveis (proprietários clientes, empresa e bancos), 8 pedidos cobrindo **todos os status** e 1 contrato de crédito. CPFs, CNPJs e RENAVAMs são fictícios, mas com dígitos verificadores válidos.

### Scripts disponíveis

| Comando | Descrição |
|---|---|
| `npm start` | Inicia o servidor |
| `npm run dev` | Inicia com nodemon (desenvolvimento) |
| `npm run seed` | **Apaga** e popula o banco com dados de exemplo |
| `npm test` | Executa os testes unitários |
| `npm run check` | Verifica a sintaxe de todos os arquivos `.js` |

---

## 🚀 Deploy

A aplicação é um servidor Node.js comum e pode ser publicada em qualquer serviço que execute Node (Render, Railway, Fly.io) com um banco no **MongoDB Atlas**:

1. Crie um cluster gratuito no MongoDB Atlas e copie a *connection string*.
2. No serviço de hospedagem, configure: build `npm install`, start `npm start`.
3. Defina as variáveis `MONGODB_URI`, `SESSION_SECRET` (aleatório) e `NODE_ENV=production`.
4. Opcional: rode `npm run seed` uma vez para dados de demonstração.

Com Docker: `docker build -t alugacar .` e `docker run -p 3000:3000 --env-file .env alugacar`.

---

## 📂 Estrutura de Pastas

```
AlugaCar/
├── src/
│   ├── server.js                # ponto de entrada: conecta ao MongoDB e sobe o servidor
│   ├── app.js                   # configuração do Express (views, middlewares, rotas)
│   ├── config/                  # conexão com o banco e sessão
│   ├── models/                  # (M) schemas Mongoose
│   │   ├── Usuario.js           #   classe base (discriminator "perfil")
│   │   ├── Cliente.js · Agente.js
│   │   ├── Automovel.js · Pedido.js · ContratoCredito.js
│   │   └── schemas/enderecoSchema.js
│   ├── views/                   # (V) templates EJS
│   │   ├── partials/            #   cabeçalho, rodapé, formulários reutilizáveis
│   │   └── auth/ clientes/ agentes/ automoveis/ pedidos/ avaliacoes/ contratos/ erros/
│   ├── controllers/             # (C) um controller por recurso
│   ├── services/                # casos de uso com acesso a dados
│   ├── domain/                  # regras puras, máquina de estados, enumerações, erros
│   ├── middlewares/             # auth/perfil, csrf, flash, erros
│   ├── helpers/                 # formatadores e componentes visuais
│   └── routes/index.js          # mapa de rotas REST
├── public/                      # CSS, JavaScript e ícones (sem CDN)
├── scripts/
│   ├── seed.js                  # dados de exemplo
│   ├── geradores.js             # gera CPF/CNPJ/RENAVAM válidos (fictícios)
│   └── verificar-sintaxe.js
├── tests/                       # testes unitários (node:test)
├── docs/
│   ├── diagramas/{sprint1,sprint2,final,fontes}
│   ├── screenshots/
│   ├── historias-de-usuario.md · evolucao-dos-modelos.md
│   └── rastreabilidade.md · roteiro-apresentacao.md
├── Dockerfile · docker-compose.yml
├── .env.example · package.json · LICENSE
└── README.md
```

### Rotas principais

| Método | Rota | Perfil | Ação |
|---|---|---|---|
| GET/POST | `/login` · `/cadastro/cliente` · `/cadastro/agente` | público | Login e cadastro |
| GET | `/painel` | todos | Painel do perfil |
| GET/POST/PUT/DELETE | `/clientes[/:id]` | agente (ou o próprio cliente) | CRUD de clientes |
| GET/POST/PUT/DELETE | `/agentes[/:id]` | agente (edição só do próprio) | CRUD de agentes |
| GET/POST/PUT/DELETE | `/automoveis[/:id]` | todos (cliente: só os seus) | CRUD de automóveis |
| GET/POST/PUT | `/pedidos[/:id]` | cliente cria/edita; todos consultam | Pedidos |
| POST | `/pedidos/:id/cancelar` · `/confirmar` | cliente dono | Cancelar / confirmar |
| GET | `/avaliacoes` | agente | Fila de pendentes |
| GET/POST | `/pedidos/:id/avaliacao` | agente | Avaliação financeira |
| POST | `/pedidos/:id/finalizar` | agente | Finalizar aluguel |
| GET/POST/PUT/DELETE | `/contratos[/:id]` | banco (demais: consulta) | Contratos de crédito |

---

## 🎥 Demonstração

| Início | Login | Cadastro do cliente |
|:---:|:---:|:---:|
| <img src="docs/screenshots/01-inicio.png" width="280"> | <img src="docs/screenshots/02-login.png" width="280"> | <img src="docs/screenshots/03-cadastro-cliente.png" width="280"> |
| **Painel do cliente** | **Novo pedido (estimativa)** | **Detalhe do pedido + histórico** |
| <img src="docs/screenshots/04-painel-cliente.png" width="280"> | <img src="docs/screenshots/05-novo-pedido.png" width="280"> | <img src="docs/screenshots/06-detalhe-pedido.png" width="280"> |
| **Painel do agente (banco)** | **Fila de análise** | **Avaliação financeira** |
| <img src="docs/screenshots/07-painel-agente.png" width="280"> | <img src="docs/screenshots/08-fila-analise.png" width="280"> | <img src="docs/screenshots/09-avaliacao-financeira.png" width="280"> |
| **Pedidos (visão do agente)** | **Automóveis** | **Concessão de crédito** |
| <img src="docs/screenshots/10-pedidos.png" width="280"> | <img src="docs/screenshots/11-automoveis.png" width="280"> | <img src="docs/screenshots/12-contrato-credito.png" width="280"> |

### Fluxo principal

1. **Ana** (cliente) cria um pedido → status **Em análise**.
2. **LocaMais** (agente) abre a fila, vê renda e comprometimento → **aprova** com justificativa.
3. **Banco Horizonte** (opcional) concede **crédito** ao pedido aprovado.
4. **Ana** confirma o pedido → **Contrato em execução**.
5. Um agente registra a devolução → **Finalizado**.

---

## 🧪 Testes

Testes unitários das regras de negócio com o executor nativo do Node.js (`node:test`), sem dependências:

```bash
npm test
```

```
# tests 18
# pass 18
# fail 0
```

Cobrem: validação de CPF, CNPJ, placa e RENAVAM; limite de 3 vínculos; validação de período e cálculo de diárias; sobreposição de reservas; **todas as transições da máquina de estados** (incluindo "pedido cancelado não pode ser aprovado nem executado"); proprietário identificado; crédito apenas por banco; Sistema Price; índice de comprometimento de renda; formatação e escape de HTML.

---

## ✅ Funcionalidades Implementadas e Pendências

| Entrega da Sprint 3 | Status |
|---|---|
| Diagramas revisados e coerentes com a implementação | ✅ |
| Protótipo funcional | ✅ |
| Cadastro e consulta de clientes (CRUD completo) | ✅ |
| Criação de pedidos de aluguel por clientes | ✅ |
| Consulta do status (e histórico) dos pedidos | ✅ |
| Avaliação financeira de pedidos por agentes | ✅ |
| Atualização do status conforme a avaliação | ✅ |
| CRUD completo de automóveis | ✅ |
| CRUD completo de agentes | ✅ |
| CRUD completo de contratos de crédito | ✅ |
| Repositório organizado, README, dados de exemplo | ✅ |

### Limitações e pendências conhecidas
- Não há upload de documentos comprobatórios de renda (os rendimentos são declarados).
- Não há integração de pagamentos nem geração de PDF do contrato.
- Não há painel administrativo (opcional no enunciado); agentes fazem a gestão de cadastros.
- Um agente só edita/exclui **o próprio** cadastro (decisão de segurança); não há recuperação de senha por e-mail.
- Testes automatizados cobrem as regras de domínio; não há testes de integração/E2E com banco em memória.
- O índice de comprometimento de renda é **indicativo** (referência de 30%) e não bloqueia a decisão do agente.

### Decisões técnicas
- **Herança com discriminators** (`usuarios` com `perfil`) para um único login e campos específicos por perfil; CPF/CNPJ únicos via índices parciais.
- **Documentos embutidos** para avaliação, histórico, endereço e vínculos; **referências** para automóvel e contrato.
- **Camadas `services` e `domain`** para manter controllers finos e regras testáveis sem banco.
- **Concorrência otimista** no Pedido para evitar avaliações conflitantes.
- **Renderização no servidor (EJS)** para um protótipo simples de executar, sem build de front-end.

---

## 🔗 Documentações utilizadas

- [Express — Guia e API](https://expressjs.com/pt-br/)
- [Mongoose — Schemas, Discriminators, Populate, Middleware](https://mongoosejs.com/docs/guide.html)
- [MongoDB — Data Modeling](https://www.mongodb.com/docs/manual/data-modeling/)
- [EJS — Embedded JavaScript templates](https://ejs.co/#docs)
- [express-session](https://github.com/expressjs/session) · [connect-mongo](https://github.com/jdesboeufs/connect-mongo)
- [Node.js Test Runner](https://nodejs.org/api/test.html)
- [OWASP — CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [Mermaid](https://mermaid.js.org/) · [Graphviz](https://graphviz.org/documentation/)
- [Conventional Commits](https://www.conventionalcommits.org/pt-br/)

---

## 👥 Autores

| Foto | Nome | GitHub |
|:---:|---|---|
| <img src="https://github.com/beatrizaandradee.png" width="80" style="border-radius:50%"> | **Beatriz Almeida Andrade** | [@beatrizaandradee](https://github.com/beatrizaandradee) |

---

## 🤝 Contribuição

1. Faça um *fork* do projeto.
2. Crie uma *branch*: `git checkout -b feat/minha-funcionalidade`.
3. Faça commits seguindo o [Conventional Commits](https://www.conventionalcommits.org/pt-br/): `git commit -m "feat: adiciona filtro por período"`.
4. Envie: `git push origin feat/minha-funcionalidade`.
5. Abra um *Pull Request* descrevendo a mudança e os testes realizados.

---

## 🙏 Agradecimentos

- Ao professor da disciplina, pelo enunciado, pelo template de README e pelos feedbacks entre as sprints.
- À PUC Minas e aos colegas de turma.
- Às comunidades do Node.js, Express, MongoDB/Mongoose e ao projeto [Lucide](https://lucide.dev/) (ícones, licença ISC).

---

## 📄 Licença

Distribuído sob a licença **MIT**. Veja [`LICENSE`](LICENSE).
