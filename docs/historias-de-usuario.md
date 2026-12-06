# 📖 Histórias de Usuário — AlugaCar

Formato: **Como** _[perfil]_, **quero** _[ação]_ **para** _[benefício]_.
Cada história tem critérios de aceitação verificáveis e aponta para o caso de uso (UC) correspondente no [diagrama de casos de uso](diagramas/final/casos-de-uso.png).

Prioridade: **Alta** = obrigatória no protótipo da Sprint 3 · **Média** = esperada no projeto final · **Baixa** = funcionalidade adicional.

---

## 👤 Perfil Cliente

### US01 — Cadastrar-me no sistema · UC01 · Alta
**Como** cliente, **quero** criar minha conta informando meus dados pessoais, endereço e rendimentos **para** poder solicitar aluguéis.

- [x] Campos obrigatórios: nome, CPF, RG, e-mail, profissão, endereço completo e senha (mínimo de 6 caracteres, com confirmação).
- [x] O CPF é validado pelos dígitos verificadores e não pode se repetir; o e-mail também é único.
- [x] Posso informar **até 3** entidades empregadoras, cada uma com seu rendimento; o sistema bloqueia a 4ª.
- [x] Após o cadastro, entro automaticamente no sistema.

### US02 — Entrar no sistema · UC02 · Alta
**Como** usuário cadastrado, **quero** fazer login com e-mail e senha **para** acessar as funções do meu perfil.

- [x] Usuários não cadastrados não acessam nenhuma página interna (são redirecionados ao login).
- [x] A senha é armazenada com hash (bcrypt), nunca em texto puro.
- [x] Mensagem genérica "E-mail ou senha inválidos" (não revela qual dos dois está errado).
- [x] Após o login volto para a página que tentei acessar.

### US03 — Manter meus dados cadastrais · UC03 · Alta
**Como** cliente, **quero** consultar, editar e excluir meu cadastro **para** manter meus dados atualizados.

- [x] Vejo meus dados, vínculos e renda total.
- [x] Posso editar qualquer dado; a senha só muda se eu preencher o campo.
- [x] Não consigo excluir a conta se houver pedido em andamento ou automóvel em meu nome.
- [x] Não consigo ver nem alterar o cadastro de outro cliente.

### US04 — Solicitar um aluguel · UC04, UC16 · Alta
**Como** cliente, **quero** criar um pedido escolhendo automóvel e período **para** alugar um carro.

- [x] O pedido registra cliente, automóvel, período, data de criação e status inicial **Em análise**.
- [x] A data de início não pode estar no passado e o término deve ser posterior ao início.
- [x] O sistema recusa períodos em que o automóvel já tem aluguel aprovado ou em execução.
- [x] Vejo uma estimativa do valor (diárias × valor da diária) antes de enviar.

### US05 — Acompanhar meus pedidos · UC05 · Alta
**Como** cliente, **quero** consultar o histórico e o status atualizado dos meus pedidos **para** saber em que etapa estão.

- [x] Lista apenas os meus pedidos, com filtro por status.
- [x] O detalhe mostra a linha do tempo de cada mudança de status (data, autor e descrição).
- [x] Vejo o parecer e a justificativa do agente quando o pedido for avaliado.

### US06 — Editar um pedido · UC06 · Alta
**Como** cliente, **quero** alterar automóvel ou período de um pedido **para** corrigir minha solicitação.

- [x] Só é possível enquanto o pedido estiver **Em análise**.
- [x] As mesmas validações de período e disponibilidade são aplicadas.

### US07 — Cancelar um pedido · UC07 · Alta
**Como** cliente, **quero** cancelar um pedido **para** desistir do aluguel.

- [x] Permitido nos status **Em análise** e **Aprovado**, com motivo opcional.
- [x] Um pedido cancelado **nunca** pode ser aprovado nem colocado em execução.
- [x] Se houver contrato de crédito ativo, ele é cancelado junto.

### US08 — Confirmar um pedido aprovado · UC08 · Média
**Como** cliente, **quero** confirmar um pedido aprovado **para** iniciar a execução do contrato.

- [x] Apenas pedidos **Aprovados** podem ser confirmados; o status passa a **Contrato em execução**.

### US09 — Cadastrar meus automóveis · UC09 · Média
**Como** cliente proprietário de veículo, **quero** cadastrar meu automóvel **para** disponibilizá-lo para aluguel.

- [x] O automóvel fica registrado com o cliente como proprietário atual.
- [x] Só posso editar/excluir automóveis meus.

---

## 🏢 Perfil Agente (Empresa ou Banco)

### US10 — Cadastrar-me como agente · UC01/UC11 · Alta
**Como** representante de uma empresa ou banco, **quero** registrar o agente **para** analisar pedidos.

- [x] Dados mínimos: tipo (Empresa ou Banco), nome fantasia, razão social, CNPJ válido e único, e-mail, endereço; opcionais: telefone, responsável e código COMPE (bancos).

### US11 — Manter clientes · UC10 · Alta
**Como** agente, **quero** cadastrar, consultar, editar e excluir clientes **para** manter a base atualizada.

- [x] Busca por nome, e-mail ou CPF; o detalhe mostra os pedidos do cliente.

### US12 — Manter agentes · UC11 · Média
**Como** agente, **quero** consultar empresas e bancos parceiros e manter o meu cadastro.

- [x] Filtro por tipo; cada agente só edita/exclui **o próprio** cadastro.
- [x] Um banco com contratos não pode virar empresa; contratos ativos impedem a exclusão.

### US13 — Manter automóveis · UC09 · Média
**Como** agente, **quero** cadastrar e manter automóveis definindo o proprietário atual **para** controlar a frota.

- [x] Proprietário obrigatório: um cliente, uma empresa ou um banco.
- [x] Placa (padrão antigo ou Mercosul) e RENAVAM validados e únicos.
- [x] Automóvel com histórico de pedidos não pode ser excluído.

### US14 — Consultar pedidos pendentes · UC12 · Alta
**Como** agente, **quero** ver a fila de pedidos **Em análise**, dos mais antigos para os mais novos, **para** priorizar as análises.

### US15 — Avaliar financeiramente um pedido · UC13 · Alta
**Como** agente, **quero** registrar um parecer (aprovado/reprovado) com justificativa **para** decidir sobre o pedido.

- [x] Apenas agentes avaliam; a avaliação registra **agente responsável, data, parecer e observação**.
- [x] O status do pedido é atualizado automaticamente (Aprovado ou Reprovado).
- [x] Vejo a renda declarada e o **índice de comprometimento de renda** como apoio à decisão.
- [x] Não é possível aprovar se o veículo já estiver reservado no período.
- [x] Avaliações simultâneas do mesmo pedido são bloqueadas (concorrência otimista).

### US16 — Finalizar um aluguel · UC14 · Baixa (adicional)
**Como** agente, **quero** registrar a devolução do veículo **para** encerrar o contrato (status **Finalizado**).

### US17 — Conceder crédito · UC15 · Média
**Como** agente do tipo **Banco**, **quero** associar um contrato de crédito a um pedido aprovado **para** financiar o aluguel.

- [x] Apenas bancos concedem crédito; empresas e clientes só consultam.
- [x] Pedido precisa estar Aprovado ou em execução e ter no máximo um contrato.
- [x] Dados: valor financiado (≤ valor do aluguel), prazo, taxa de juros, parcela (Sistema Price) e situação (Ativo, Quitado, Inadimplente, Cancelado).
