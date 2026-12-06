/**
 * Testes unitários das regras de negócio (sem banco de dados).
 * Executar: npm test
 */
const test = require('node:test');
const assert = require('node:assert/strict');

const regras = require('../src/domain/regras');
const { STATUS, podeTransitar, ehFinal, TRANSICOES } = require('../src/domain/statusPedido');
const { RegraNegocioError } = require('../src/domain/erros');
const { PERFIS, TIPOS_AGENTE, TIPOS_PROPRIETARIO, MAX_EMPREGOS } = require('../src/domain/constantes');
const { gerarCPF, gerarCNPJ, gerarRenavam } = require('../scripts/geradores');

const d = (iso) => regras.parseDataISO(iso);

test('CPF: aceita válidos (com ou sem máscara) e rejeita inválidos', () => {
  assert.equal(regras.validarCPF('529.982.247-25'), true);
  assert.equal(regras.validarCPF('52998224725'), true);
  assert.equal(regras.validarCPF(gerarCPF('123456789')), true);
  assert.equal(regras.validarCPF('529.982.247-26'), false);
  assert.equal(regras.validarCPF('111.111.111-11'), false, 'sequência repetida');
  assert.equal(regras.validarCPF('123'), false);
  assert.equal(regras.validarCPF(''), false);
});

test('CNPJ: aceita válidos e rejeita inválidos', () => {
  assert.equal(regras.validarCNPJ('11.222.333/0001-81'), true);
  assert.equal(regras.validarCNPJ(gerarCNPJ('445556660001')), true);
  assert.equal(regras.validarCNPJ('11.222.333/0001-82'), false);
  assert.equal(regras.validarCNPJ('00000000000000'), false);
});

test('Placa: padrões antigo e Mercosul', () => {
  assert.equal(regras.validarPlaca('ABC-1234'), true);
  assert.equal(regras.validarPlaca('abc1d23'), true);
  assert.equal(regras.validarPlaca('AB12345'), false);
  assert.equal(regras.normalizarPlaca('abc-1d23'), 'ABC1D23');
});

test('RENAVAM (matrícula do veículo): dígito verificador', () => {
  const renavam = gerarRenavam('0123456789');
  assert.equal(regras.validarRenavam(renavam), true);
  const errado = renavam.slice(0, 10) + ((Number(renavam[10]) + 1) % 10);
  assert.equal(regras.validarRenavam(errado), false);
  assert.equal(regras.validarRenavam('123'), false);
});

test(`Cliente: no máximo ${MAX_EMPREGOS} vínculos empregador/rendimento`, () => {
  const emp = (n) => Array.from({ length: n }, (_, i) => ({ entidade: `E${i}`, rendimento: 1000 }));
  assert.equal(regras.validarQuantidadeEmpregos(emp(0)), true);
  assert.equal(regras.validarQuantidadeEmpregos(emp(3)), true);
  assert.throws(() => regras.validarQuantidadeEmpregos(emp(4)), RegraNegocioError);
  assert.equal(regras.calcularRendaTotal(emp(3)), 3000);
});

test('Datas: parse de AAAA-MM-DD e cálculo de diárias', () => {
  assert.equal(d('2026-02-30'), null, 'data inexistente');
  assert.equal(d('10/12/2026'), null, 'formato inválido');
  assert.equal(regras.calcularDiarias(d('2026-12-10'), d('2026-12-15')), 5);
  assert.equal(regras.calcularDiarias(d('2026-12-31'), d('2027-01-02')), 2);
});

test('Período de aluguel: início não pode ser no passado e fim deve ser posterior', () => {
  const hoje = d('2026-12-06');
  assert.equal(regras.validarPeriodoAluguel(d('2026-12-06'), d('2026-12-08'), hoje), true);
  assert.throws(() => regras.validarPeriodoAluguel(d('2026-12-05'), d('2026-12-08'), hoje), /passado/);
  assert.throws(() => regras.validarPeriodoAluguel(d('2026-12-10'), d('2026-12-10'), hoje), /posterior/);
  assert.throws(() => regras.validarPeriodoAluguel(d('2026-12-10'), d('2028-12-10'), hoje), /máximo/);
  assert.throws(() => regras.validarPeriodoAluguel(null, d('2026-12-10'), hoje), RegraNegocioError);
});

test('Disponibilidade: detecção de sobreposição de períodos', () => {
  const [a, b, c2, e] = ['2026-12-10', '2026-12-15', '2026-12-20', '2026-12-25'].map(d);
  assert.equal(regras.periodosSeSobrepoem(a, c2, b, e), true, 'parcialmente sobreposto');
  assert.equal(regras.periodosSeSobrepoem(a, b, b, c2), false, 'devolução no dia da retirada seguinte');
  assert.equal(regras.periodosSeSobrepoem(a, b, c2, e), false, 'sem interseção');
});

test('Máquina de estados: transições permitidas', () => {
  assert.equal(podeTransitar(STATUS.EM_ANALISE, STATUS.APROVADO), true);
  assert.equal(podeTransitar(STATUS.EM_ANALISE, STATUS.REPROVADO), true);
  assert.equal(podeTransitar(STATUS.EM_ANALISE, STATUS.CANCELADO), true);
  assert.equal(podeTransitar(STATUS.APROVADO, STATUS.CONTRATO_EM_EXECUCAO), true);
  assert.equal(podeTransitar(STATUS.APROVADO, STATUS.CANCELADO), true);
  assert.equal(podeTransitar(STATUS.CONTRATO_EM_EXECUCAO, STATUS.FINALIZADO), true);
});

test('Regra: pedido cancelado não pode ser aprovado nem colocado em execução', () => {
  assert.equal(podeTransitar(STATUS.CANCELADO, STATUS.APROVADO), false);
  assert.equal(podeTransitar(STATUS.CANCELADO, STATUS.CONTRATO_EM_EXECUCAO), false);
  assert.throws(() => regras.assegurarTransicao(STATUS.CANCELADO, STATUS.APROVADO), RegraNegocioError);
  assert.throws(() => regras.assegurarTransicao(STATUS.CANCELADO, STATUS.CONTRATO_EM_EXECUCAO), RegraNegocioError);
});

test('Máquina de estados: outras transições proibidas e estados finais', () => {
  assert.equal(podeTransitar(STATUS.EM_ANALISE, STATUS.CONTRATO_EM_EXECUCAO), false, 'não pula a avaliação');
  assert.equal(podeTransitar(STATUS.REPROVADO, STATUS.APROVADO), false);
  assert.equal(podeTransitar(STATUS.CONTRATO_EM_EXECUCAO, STATUS.CANCELADO), false);
  [STATUS.REPROVADO, STATUS.CANCELADO, STATUS.FINALIZADO].forEach((s) => assert.equal(ehFinal(s), true));
  Object.keys(STATUS).forEach((s) => assert.ok(Array.isArray(TRANSICOES[s]), `transições definidas para ${s}`));
});

test('Regra: automóvel deve ter proprietário identificado (cliente, empresa ou banco)', () => {
  assert.equal(regras.assegurarProprietarioValido({ perfil: PERFIS.CLIENTE }), TIPOS_PROPRIETARIO.CLIENTE);
  assert.equal(regras.assegurarProprietarioValido({ perfil: PERFIS.AGENTE, tipo: TIPOS_AGENTE.EMPRESA }), TIPOS_PROPRIETARIO.EMPRESA);
  assert.equal(regras.assegurarProprietarioValido({ perfil: PERFIS.AGENTE, tipo: TIPOS_AGENTE.BANCO }), TIPOS_PROPRIETARIO.BANCO);
  assert.throws(() => regras.assegurarProprietarioValido(null), RegraNegocioError);
  assert.throws(() => regras.assegurarProprietarioValido({ perfil: 'Outro' }), RegraNegocioError);
});

test('Regra: contrato de crédito só pode ser concedido por agente do tipo banco', () => {
  assert.equal(regras.assegurarAgenteBanco({ perfil: PERFIS.AGENTE, tipo: TIPOS_AGENTE.BANCO }), true);
  assert.throws(() => regras.assegurarAgenteBanco({ perfil: PERFIS.AGENTE, tipo: TIPOS_AGENTE.EMPRESA }), RegraNegocioError);
  assert.throws(() => regras.assegurarAgenteBanco({ perfil: PERFIS.CLIENTE }), RegraNegocioError);
});

test('Crédito: parcela pelo Sistema Price', () => {
  assert.equal(regras.calcularParcela(1200, 0, 12), 100);
  assert.equal(regras.calcularParcela(10000, 1, 12), 888.49);
  assert.equal(regras.calcularParcela(0, 1, 12), 0);
});

test('Análise financeira: índice de comprometimento de renda', () => {
  const curto = regras.calcularComprometimentoRenda({ valorDiaria: 100, diarias: 5, rendaMensal: 5000 });
  assert.equal(curto.indice, 0.1);
  assert.equal(curto.dentroDoLimite, true);
  const longo = regras.calcularComprometimentoRenda({ valorDiaria: 100, diarias: 60, rendaMensal: 5000 });
  assert.equal(longo.custoMensal, 3000, 'períodos longos usam o custo mensal equivalente');
  assert.equal(longo.dentroDoLimite, false);
  assert.equal(regras.calcularComprometimentoRenda({ valorDiaria: 100, diarias: 5, rendaMensal: 0 }).indice, null);
});
