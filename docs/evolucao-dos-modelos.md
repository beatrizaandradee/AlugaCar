# 🔄 Evolução dos modelos UML entre as sprints

Este documento registra **o que mudou** nos diagramas a cada sprint e **por quê**, mostrando a coerência entre requisitos, modelagem e código.
As imagens de cada versão ficam em [`docs/diagramas/`](diagramas/) e as fontes editáveis (Mermaid, Graphviz e Python) em [`docs/diagramas/fontes/`](diagramas/fontes/).

| Diagrama | Sprint 1 | Sprint 2 | Sprint 3 (final) |
|---|---|---|---|
| Casos de uso | [v1](diagramas/sprint1/casos-de-uso.png) | [v2](diagramas/sprint2/casos-de-uso.png) | [final](diagramas/final/casos-de-uso.png) |
| Classes | [v1](diagramas/sprint1/classes.png) | [v2](diagramas/sprint2/classes.png) | [final](diagramas/final/classes.png) |
| Pacotes | [v1](diagramas/sprint1/pacotes.png) | [v2](diagramas/sprint2/pacotes.png) | [final](diagramas/final/pacotes.png) |
| Componentes | — | [v1](diagramas/sprint2/componentes.png) | [final](diagramas/final/componentes.png) |
| Estados do pedido | — | — | [novo](diagramas/final/estados-pedido.png) |
| Sequência (avaliação / criação de pedido) | — | — | [avaliação](diagramas/final/sequencia-avaliacao.png) · [pedido](diagramas/final/sequencia-criar-pedido.png) |
| Modelo de dados (MongoDB) | — | — | [novo](diagramas/final/modelo-dados.png) |

---

## Sprint 1 → Sprint 2

### Diagrama de Classes
| Antes (Sprint 1) | Depois (Sprint 2) | Motivo |
|---|---|---|
| `Usuario` separado, ligado a `Cliente` e `Agente` por associação 1–0..1 | `Usuario` **abstrata** com `Cliente` e `Agente` como **especializações** | Evita dados duplicados (nome, e-mail, endereço) e torna o **perfil** parte do próprio usuário, como exige o enunciado. Implementado com *discriminators* do Mongoose (uma coleção `usuarios`). |
| `endereco: String` | Classe `Endereco` (composição) | Endereço estruturado (logradouro, número, bairro, cidade, UF, CEP) permite validação campo a campo. |
| `empregadores: String[]` + `rendimentos: Number[]` (vetores paralelos) | Classe `Emprego {entidade, rendimento}` com multiplicidade **0..3** | Vetores paralelos podiam ficar desalinhados; a composição garante que cada rendimento pertence a uma entidade e torna explícita a regra de no máximo 3 vínculos. |
| `status: String`, `tipo: String` | Enumerações `StatusPedido` e `TipoAgente` | Restringe valores válidos e documenta os status mínimos. |
| `proprietario: String` | Associação `Automovel → Usuario` | O proprietário passa a ser um cliente, empresa ou banco **cadastrado**. |
| `ContratoCredito {valor, prazo}` | `{valorFinanciado, prazoMeses, situacao}` | Atende ao item 4.6 (valor financiado, prazo e situação do crédito). |

### Casos de uso
- Incluídos **UC08 Confirmar pedido aprovado** (para chegar a "Contrato em execução") e **UC16 Verificar disponibilidade do veículo** («include» de criar, confirmar e avaliar).
- Atores **Empresa** e **Banco** passam a especializar **Agente**; apenas **Banco** se associa a **UC15 Manter contratos de crédito**.

### Pacotes e componentes
- A visão lógica genérica (View/Controller/Model/Persistência) foi detalhada nos pacotes reais do código: `routes`, `controllers`, `views`, `models`, `services`, `domain`, `middlewares`, `helpers`, `config`.
- Criado o **Diagrama de Componentes** (entrega da Sprint 2), refletindo o primeiro incremento: CRUD de clientes em MVC persistido no MongoDB.

---

## Sprint 2 → Sprint 3

### Diagrama de Classes
| Mudança | Motivo |
|---|---|
| `Avaliacao` vira **`AvaliacaoFinanceira`**, **embutida** no `Pedido` (composição 0..1) com `indiceComprometimento` | No MongoDB a avaliação é sempre lida junto com o pedido; embutir evita junções e garante atomicidade ao atualizar avaliação + status. |
| Novo `EventoHistorico` (composição 1..* em `Pedido`) | Atende "consultar o histórico ou, ao menos, o status": cada transição guarda data, autor e descrição. |
| Novo status **`FINALIZADO`** | Encerrar o ciclo do aluguel após a devolução (status adicional documentado no README). |
| `Pedido.valorDiaria` (cópia do valor no momento do pedido) e `Automovel.valorDiaria` | Permite calcular `valorTotal` e o comprometimento de renda; mudanças de preço não alteram pedidos antigos. |
| `Automovel.tipoProprietario` (`CLIENTE`/`EMPRESA`/`BANCO`) | Torna explícito o tipo do proprietário atual exigido no item 4.2. |
| `ContratoCredito` ganha `taxaJurosMensal`, `valorParcela`, `dataConcessao` e enum `SituacaoCredito` | Cálculo da parcela pelo Sistema Price e gestão da situação do crédito. |
| `Agente` ganha `razaoSocial`, `responsavel`, `codigoBanco` | Dados mínimos definidos e documentados pela aluna (item 4.3). |

### Novos diagramas
- **Estados do Pedido** — formaliza a máquina de estados implementada em `src/domain/statusPedido.js`, incluindo a regra "pedido cancelado não pode ser aprovado nem executado".
- **Sequência** — fluxos de avaliação financeira e criação de pedido, mostrando middlewares, controller, service, regras e banco.
- **Modelo de dados** — coleções do MongoDB, índices únicos e referências.

### Pacotes e componentes
- Inclusão do pacote **`domain`** (regras puras, testadas com `node:test`) e do pacote **`services`** entre controllers e models, deixando os controllers finos.
- Componentes de **Segurança** (autenticação, autorização por perfil, CSRF) e **Gerenciador de Sessão** (sessões persistidas no MongoDB).

---

## Coerência modelo ↔ código (Sprint 3)

| Elemento UML | Arquivo |
|---|---|
| `Usuario`, `Cliente`, `Agente`, `Endereco`, `Emprego` | `src/models/Usuario.js`, `Cliente.js`, `Agente.js`, `schemas/enderecoSchema.js` |
| `Automovel` | `src/models/Automovel.js` |
| `Pedido`, `AvaliacaoFinanceira`, `EventoHistorico` | `src/models/Pedido.js` |
| `ContratoCredito` | `src/models/ContratoCredito.js` |
| Enumerações | `src/domain/constantes.js`, `src/domain/statusPedido.js` |
| Diagrama de estados | `src/domain/statusPedido.js` (`TRANSICOES`) + `tests/regras.test.js` |
| Sequência da avaliação | `src/routes/index.js` → `avaliacaoController.registrar` → `pedidoService.avaliar` |
