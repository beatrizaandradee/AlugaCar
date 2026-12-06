const { ContratoCredito, Pedido, Agente } = require('../models');
const { RegraNegocioError, NaoEncontradoError, AcessoNegadoError } = require('../domain/erros');
const { PERFIS, TIPOS_AGENTE, SITUACOES_CREDITO } = require('../domain/constantes');
const { STATUS_ACEITAM_CONTRATO, rotuloStatus } = require('../domain/statusPedido');
const { assegurarAgenteBanco } = require('../domain/regras');

function numero(v) {
  return Number(String(v ?? '').replace(',', '.'));
}

function montarDados(body) {
  return {
    valorFinanciado: numero(body.valorFinanciado),
    prazoMeses: numero(body.prazoMeses),
    taxaJurosMensal: numero(body.taxaJurosMensal),
    observacao: typeof body.observacao === 'string' ? body.observacao.trim() : ''
  };
}

const POPULAR = [
  { path: 'banco', select: 'nome codigoBanco cnpj' },
  {
    path: 'pedido',
    populate: [
      { path: 'cliente', select: 'nome cpf' },
      { path: 'automovel', select: 'marca modelo ano placa' }
    ]
  }
];

/** Banco só gerencia os próprios contratos. */
function assegurarBancoDono(contrato, usuario) {
  assegurarAgenteBanco(usuario);
  if (String(contrato.banco._id || contrato.banco) !== String(usuario.id)) {
    throw new AcessoNegadoError('Somente o banco que concedeu o crédito pode alterar este contrato.');
  }
}

async function listar(usuario) {
  let filtro = {};
  if (usuario.perfil === PERFIS.AGENTE && usuario.tipo === TIPOS_AGENTE.BANCO) filtro = { banco: usuario.id };
  if (usuario.perfil === PERFIS.CLIENTE) {
    const pedidos = await Pedido.find({ cliente: usuario.id }).distinct('_id');
    filtro = { pedido: { $in: pedidos } };
  }
  return ContratoCredito.find(filtro).populate(POPULAR).sort({ dataConcessao: -1 });
}

async function buscar(id, usuario) {
  const contrato = await ContratoCredito.findById(id).populate(POPULAR);
  if (!contrato) throw new NaoEncontradoError('Contrato de crédito não encontrado.');
  if (usuario.perfil === PERFIS.CLIENTE && String(contrato.pedido.cliente._id) !== String(usuario.id)) {
    throw new AcessoNegadoError('Você só pode consultar contratos dos seus próprios pedidos.');
  }
  return contrato;
}

/** Pedidos que ainda podem receber contrato de crédito (aprovados/em execução e sem contrato). */
async function pedidosElegiveis() {
  const comContrato = await ContratoCredito.distinct('pedido');
  return Pedido.find({ status: { $in: STATUS_ACEITAM_CONTRATO }, _id: { $nin: comContrato } })
    .populate('cliente', 'nome')
    .populate('automovel', 'marca modelo placa')
    .sort({ dataCriacao: -1 });
}

/**
 * Regras: concedido apenas por agente BANCO; pedido aprovado ou em execução;
 * no máximo um contrato por pedido; valor financiado ≤ valor total do aluguel.
 */
async function criar(body, usuario) {
  assegurarAgenteBanco(usuario);
  const banco = await Agente.findById(usuario.id);
  assegurarAgenteBanco(banco);

  const pedido = await Pedido.findById(body.pedido).catch(() => null);
  if (!pedido) throw new RegraNegocioError('Selecione um pedido válido.');
  if (!STATUS_ACEITAM_CONTRATO.includes(pedido.status)) {
    throw new RegraNegocioError(`Pedidos com status "${rotuloStatus(pedido.status)}" não podem receber contrato de crédito.`);
  }
  if (await ContratoCredito.exists({ pedido: pedido._id })) {
    throw new RegraNegocioError('Este pedido já possui um contrato de crédito.');
  }
  const dados = montarDados(body);
  if (dados.valorFinanciado > pedido.valorTotal) {
    throw new RegraNegocioError('O valor financiado não pode ser maior que o valor total do aluguel.');
  }
  return ContratoCredito.create({ ...dados, pedido: pedido._id, banco: banco._id, situacao: SITUACOES_CREDITO.ATIVO });
}

async function atualizar(id, body, usuario) {
  const contrato = await buscar(id, usuario);
  assegurarBancoDono(contrato, usuario);
  const dados = montarDados(body);
  if (dados.valorFinanciado > contrato.pedido.valorTotal) {
    throw new RegraNegocioError('O valor financiado não pode ser maior que o valor total do aluguel.');
  }
  const situacao = String(body.situacao || '').toUpperCase();
  if (!Object.values(SITUACOES_CREDITO).includes(situacao)) throw new RegraNegocioError('Situação de crédito inválida.');
  contrato.set({ ...dados, situacao });
  return contrato.save();
}

async function excluir(id, usuario) {
  const contrato = await buscar(id, usuario);
  assegurarBancoDono(contrato, usuario);
  await contrato.deleteOne();
  return contrato;
}

async function resumoBanco(usuario) {
  const contratos = await ContratoCredito.find({ banco: usuario.id }).lean();
  const ativos = contratos.filter((c) => c.situacao === SITUACOES_CREDITO.ATIVO);
  return {
    total: contratos.length,
    ativos: ativos.length,
    volumeAtivo: ativos.reduce((acc, c) => acc + c.valorFinanciado, 0)
  };
}

module.exports = { listar, buscar, pedidosElegiveis, criar, atualizar, excluir, resumoBanco };
