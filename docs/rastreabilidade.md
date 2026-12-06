# 🧭 Matriz de rastreabilidade — requisitos → modelagem → código

Mostra onde cada requisito do enunciado está modelado e implementado.

## Funcionalidades obrigatórias

| Requisito (enunciado) | História / UC | Rotas | Implementação | Status |
|---|---|---|---|---|
| 3 · Perfis Cliente e Agente; acesso exige cadastro prévio | US01, US02, US10 · UC01, UC02 | `GET/POST /login`, `/cadastro/*`, `POST /logout` | `authController`, `middlewares/auth.js` (`autenticado`, `exigirPerfil`) | ✅ |
| 4.1 · CRUD de clientes (nome, CPF, RG, endereço, profissão, empregadores, rendimentos) | US03, US11 · UC03, UC10 | `/clientes` (GET, POST, PUT, DELETE) | `clienteController`, `usuarioService`, `models/Cliente.js` | ✅ |
| 4.1 · Até 3 vínculos empregatícios | US01 | — | `Cliente.empregos` (validador) + `regras.validarQuantidadeEmpregos` + limite na interface | ✅ |
| 4.2 · CRUD de automóveis (marca, modelo, ano, placa, matrícula, proprietário) | US09, US13 · UC09 | `/automoveis` | `automovelController`, `automovelService`, `models/Automovel.js` | ✅ |
| 4.2 · Proprietário: cliente, empresa ou banco | US13 | — | `regras.assegurarProprietarioValido`, `tipoProprietario` | ✅ |
| 4.3 · Cadastro de agentes (Empresa/Banco) com dados documentados | US10, US12 · UC11 | `/agentes` | `agenteController`, `models/Agente.js` | ✅ |
| 4.4 · Cliente cria, consulta, edita e cancela os próprios pedidos | US04–US07 · UC04–UC07 | `/pedidos`, `/pedidos/:id/cancelar` | `pedidoController`, `pedidoService` | ✅ |
| 4.4 · Pedido com cliente, automóvel, período, data de criação, status, agente | — | — | `models/Pedido.js` (`dataCriacao` via timestamps) | ✅ |
| 4.4 · Histórico / status atualizado | US05 · UC05 | `GET /pedidos/:id` | `Pedido.historico` + linha do tempo em `pedidos/mostrar.ejs` | ✅ |
| 4.5 · Agentes consultam pendentes e registram avaliação | US14, US15 · UC12, UC13 | `GET /avaliacoes`, `GET/POST /pedidos/:id/avaliacao` | `avaliacaoController`, `pedidoService.avaliar` | ✅ |
| 4.5 · Avaliação: agente, data, parecer, observação | US15 | — | `Pedido.avaliacao` (subdocumento) | ✅ |
| 4.5 · Status atualizado após avaliação | US15 | — | `pedido.registrarStatus()` | ✅ |
| 4.6 · Contrato de crédito opcional (pedido, banco, valor, prazo, situação) | US17 · UC15 | `/contratos` | `contratoController`, `contratoService`, `models/ContratoCredito.js` | ✅ |

## Regras de negócio (item 5)

| Regra | Onde é garantida | Teste |
|---|---|---|
| Apenas usuários cadastrados usam o sistema | `router.use(autenticado)` em `src/routes/index.js` | — |
| Cliente só manipula os próprios pedidos | `pedidoService.assegurarAcesso/assegurarDono`, `exigirPerfil(Cliente)` | — |
| Pedido cancelado não pode ser aprovado/executado | Máquina de estados `statusPedido.TRANSICOES` + `regras.assegurarTransicao` | `tests/regras.test.js` |
| Apenas agentes avaliam | `exigirPerfil(Agente)` + verificação em `pedidoService.avaliar` | — |
| Avaliação registra o agente | `avaliacao.agente = usuario.id` | — |
| Máx. 3 vínculos de empregador/rendimento | Validador do schema + `regras.validarQuantidadeEmpregos` | `tests/regras.test.js` |
| Crédito concedido somente por banco | `exigirBanco` + `regras.assegurarAgenteBanco` | `tests/regras.test.js` |
| Automóvel com proprietário identificado | `regras.assegurarProprietarioValido` + `required` no schema | `tests/regras.test.js` |
| Alterações refletidas nos diagramas | [`evolucao-dos-modelos.md`](evolucao-dos-modelos.md) | — |

## Regras adicionais (definidas pela aluna)

| Regra | Onde |
|---|---|
| Início do aluguel não pode ser no passado; término após o início; máximo de 365 dias | `regras.validarPeriodoAluguel` |
| Mesmo automóvel não pode ter aluguéis aprovados/em execução sobrepostos | `pedidoService.assegurarDisponibilidade` |
| Só pedidos "Em análise" podem ser editados | `pedidoService.atualizar` |
| Valor financiado ≤ valor total do aluguel; 1 contrato por pedido | `contratoService.criar/atualizar`, índice único em `pedido` |
| Cancelar pedido cancela o contrato de crédito ativo | `pedidoService.cancelar` |
| CPF, CNPJ, placa e RENAVAM validados e únicos | `regras.js` + índices únicos |
| Exclusões bloqueadas quando há dependências | `usuarioService.excluir*`, `automovelService.excluir` |
