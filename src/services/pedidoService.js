const mongoose = require('mongoose');
const { Pedido, Automovel, ContratoCredito } = require('../models');
const { RegraNegocioError, NaoEncontradoError, AcessoNegadoError } = require('../domain/erros');
const { PERFIS, PARECERES, SITUACOES_CREDITO } = require('../domain/constantes');
const { STATUS, STATUS_QUE_OCUPAM_VEICULO } = require('../domain/statusPedido');
const {
  parseDataISO,
  validarPeriodoAluguel,
  assegurarTransicao,
  calcularDiarias,
  calcularComprometimentoRenda,
  calcularRendaTotal
} = require('../domain/regras');

const POPULAR_DETALHE = [
  { path: 'cliente', select: 'nome email cpf telefone profissao empregos endereco' },
  { path: 'automovel', populate: { path: 'proprietario', select: 'nome perfil tipo' } },
  { path: 'agenteResponsavel', select: 'nome tipo' },
  { path: 'avaliacao.agente', select: 'nome tipo' },
  { path: 'historico.autor', select: 'nome perfil' },
  { path: 'contrato', populate: { path: 'banco', select: 'nome codigoBanco' } }
];

function texto(v) {
  return typeof v === 'string' ? v.trim() : '';
}

function ehCliente(usuario) {
  return usuario && usuario.perfil === PERFIS.CLIENTE;
}

function ehAgente(usuario) {
  return usuario && usuario.perfil === PERFIS.AGENTE;
}

/** Regra: o cliente só acessa os próprios pedidos; agentes acessam todos. */
function assegurarAcesso(pedido, usuario) {
  if (ehAgente(usuario)) return;
  const donoId = String(pedido.cliente._id || pedido.cliente);
  if (!ehCliente(usuario) || donoId !== String(usuario.id)) {
    throw new AcessoNegadoError('Você só pode acessar os seus próprios pedidos.');
  }
}

function assegurarDono(pedido, usuario) {
  if (!ehCliente(usuario) || String(pedido.cliente._id || pedido.cliente) !== String(usuario.id)) {
    throw new AcessoNegadoError('Apenas o cliente que criou o pedido pode realizar esta operação.');
  }
}

/** Regra: o mesmo automóvel não pode ter dois aluguéis aprovados/em execução sobrepostos. */
async function assegurarDisponibilidade(automovelId, inicio, fim, ignorarPedidoId) {
  const conflito = await Pedido.findOne({
    _id: { $ne: ignorarPedidoId },
    automovel: automovelId,
    status: { $in: STATUS_QUE_OCUPAM_VEICULO },
    dataInicio: { $lt: fim },
    dataFim: { $gt: inicio }
  }).lean();
  if (conflito) {
    throw new RegraNegocioError('O automóvel já está reservado (aluguel aprovado ou em execução) em parte do período informado.');
  }
}

function lerPeriodo(body) {
  const inicio = parseDataISO(body.dataInicio);
  const fim = parseDataISO(body.dataFim);
  validarPeriodoAluguel(inicio, fim);
  return { inicio, fim };
}

/* ------------------------------- consultas ------------------------------- */

async function listar(usuario, { status } = {}) {
  const filtro = {};
  if (ehCliente(usuario)) filtro.cliente = usuario.id;
  if (Object.values(STATUS).includes(status)) filtro.status = status;
  return Pedido.find(filtro)
    .populate('cliente', 'nome')
    .populate('automovel', 'marca modelo ano placa')
    .sort({ dataCriacao: -1 });
}

async function listarPendentes() {
  return Pedido.find({ status: STATUS.EM_ANALISE })
    .populate('cliente', 'nome empregos')
    .populate('automovel', 'marca modelo ano placa')
    .sort({ dataCriacao: 1 }); // fila: mais antigos primeiro
}

async function buscar(id, usuario) {
  const pedido = await Pedido.findById(id).populate(POPULAR_DETALHE);
  if (!pedido) throw new NaoEncontradoError('Pedido não encontrado.');
  assegurarAcesso(pedido, usuario);
  return pedido;
}

/** Contagem por status para os painéis. */
async function resumoPorStatus(usuario) {
  const filtro = ehCliente(usuario) ? { cliente: new mongoose.Types.ObjectId(usuario.id) } : {};
  const grupos = await Pedido.aggregate([{ $match: filtro }, { $group: { _id: '$status', total: { $sum: 1 } } }]);
  const resumo = Object.fromEntries(Object.values(STATUS).map((s) => [s, 0]));
  grupos.forEach((g) => { resumo[g._id] = g.total; });
  resumo.TOTAL = grupos.reduce((acc, g) => acc + g.total, 0);
  return resumo;
}

/* --------------------------- operações do cliente --------------------------- */

async function criar(body, usuario) {
  if (!ehCliente(usuario)) throw new AcessoNegadoError('Apenas clientes podem criar pedidos de aluguel.');
  const { inicio, fim } = lerPeriodo(body);
  const automovel = await Automovel.findById(texto(body.automovel)).catch(() => null);
  if (!automovel) throw new RegraNegocioError('Selecione um automóvel válido.');
  await assegurarDisponibilidade(automovel._id, inicio, fim);

  const pedido = new Pedido({
    cliente: usuario.id,
    automovel: automovel._id,
    dataInicio: inicio,
    dataFim: fim,
    valorDiaria: automovel.valorDiaria,
    observacoesCliente: texto(body.observacoesCliente)
  });
  pedido.registrarStatus(STATUS.EM_ANALISE, usuario.id, 'Pedido criado pelo cliente.');
  return pedido.save();
}

async function atualizar(id, body, usuario) {
  const pedido = await buscar(id, usuario);
  assegurarDono(pedido, usuario);
  if (pedido.status !== STATUS.EM_ANALISE) {
    throw new RegraNegocioError('Somente pedidos "Em análise" podem ser editados.');
  }
  const { inicio, fim } = lerPeriodo(body);
  const automovel = await Automovel.findById(texto(body.automovel)).catch(() => null);
  if (!automovel) throw new RegraNegocioError('Selecione um automóvel válido.');
  await assegurarDisponibilidade(automovel._id, inicio, fim, pedido._id);

  pedido.set({
    automovel: automovel._id,
    dataInicio: inicio,
    dataFim: fim,
    valorDiaria: automovel.valorDiaria,
    observacoesCliente: texto(body.observacoesCliente)
  });
  pedido.historico.push({ status: pedido.status, autor: usuario.id, descricao: 'Pedido editado pelo cliente.' });
  return pedido.save();
}

async function cancelar(id, usuario, motivo) {
  const pedido = await buscar(id, usuario);
  assegurarDono(pedido, usuario);
  assegurarTransicao(pedido.status, STATUS.CANCELADO);
  const descricao = texto(motivo) ? `Cancelado pelo cliente: ${texto(motivo)}` : 'Cancelado pelo cliente.';
  pedido.registrarStatus(STATUS.CANCELADO, usuario.id, descricao);
  await pedido.save();
  // Um contrato de crédito vinculado perde o objeto: é cancelado junto.
  await ContratoCredito.updateOne(
    { pedido: pedido._id, situacao: SITUACOES_CREDITO.ATIVO },
    { situacao: SITUACOES_CREDITO.CANCELADO, observacao: 'Cancelado automaticamente: pedido de aluguel cancelado pelo cliente.' }
  );
  return pedido;
}

/** Cliente confirma um pedido aprovado: contrato entra em execução. */
async function confirmar(id, usuario) {
  const pedido = await buscar(id, usuario);
  assegurarDono(pedido, usuario);
  assegurarTransicao(pedido.status, STATUS.CONTRATO_EM_EXECUCAO);
  await assegurarDisponibilidade(pedido.automovel._id, pedido.dataInicio, pedido.dataFim, pedido._id);
  pedido.registrarStatus(STATUS.CONTRATO_EM_EXECUCAO, usuario.id, 'Cliente confirmou o pedido aprovado. Contrato em execução.');
  return pedido.save();
}

/* --------------------------- operações do agente --------------------------- */

/** Dados de apoio à decisão exibidos na tela de avaliação. */
function indicadoresFinanceiros(pedido) {
  const rendaMensal = calcularRendaTotal(pedido.cliente.empregos);
  const diarias = calcularDiarias(pedido.dataInicio, pedido.dataFim);
  return { rendaMensal, diarias, ...calcularComprometimentoRenda({ valorDiaria: pedido.valorDiaria, diarias, rendaMensal }) };
}

/**
 * Registra a avaliação financeira. Regras:
 *  - apenas agentes avaliam; a avaliação registra qual agente a realizou;
 *  - só pedidos "Em análise" podem ser avaliados (cancelado nunca é aprovado);
 *  - aprovar exige o automóvel livre no período.
 */
async function avaliar(id, body, usuario) {
  if (!ehAgente(usuario)) throw new AcessoNegadoError('Apenas agentes podem realizar avaliações financeiras.');
  const pedido = await buscar(id, usuario);
  const parecer = texto(body.parecer).toUpperCase();
  if (!Object.values(PARECERES).includes(parecer)) throw new RegraNegocioError('Selecione o parecer: aprovado ou reprovado.');
  const novoStatus = parecer === PARECERES.APROVADO ? STATUS.APROVADO : STATUS.REPROVADO;
  assegurarTransicao(pedido.status, novoStatus);
  if (novoStatus === STATUS.APROVADO) {
    await assegurarDisponibilidade(pedido.automovel._id, pedido.dataInicio, pedido.dataFim, pedido._id);
  }

  const { indice } = indicadoresFinanceiros(pedido);
  pedido.avaliacao = {
    agente: usuario.id,
    data: new Date(),
    parecer,
    observacao: texto(body.observacao),
    indiceComprometimento: indice
  };
  pedido.agenteResponsavel = usuario.id;
  pedido.registrarStatus(novoStatus, usuario.id, `Avaliação financeira: ${parecer === PARECERES.APROVADO ? 'aprovado' : 'reprovado'}.`);
  return pedido.save();
}

/** Agente encerra um aluguel em execução (status adicional FINALIZADO). */
async function finalizar(id, usuario) {
  if (!ehAgente(usuario)) throw new AcessoNegadoError('Apenas agentes podem finalizar contratos.');
  const pedido = await buscar(id, usuario);
  assegurarTransicao(pedido.status, STATUS.FINALIZADO);
  pedido.registrarStatus(STATUS.FINALIZADO, usuario.id, 'Aluguel finalizado e veículo devolvido.');
  return pedido.save();
}

module.exports = {
  listar,
  listarPendentes,
  buscar,
  resumoPorStatus,
  criar,
  atualizar,
  cancelar,
  confirmar,
  avaliar,
  finalizar,
  indicadoresFinanceiros,
  assegurarDisponibilidade
};
