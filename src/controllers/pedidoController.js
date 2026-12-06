const pedidoService = require('../services/pedidoService');
const automovelService = require('../services/automovelService');
const { aoErro, voltarComErro } = require('../helpers/http');
const { STATUS } = require('../domain/statusPedido');
const fmt = require('../helpers/formatadores');

function valores(res, pedido) {
  if (Object.keys(res.locals.old).length) return res.locals.old;
  if (!pedido) return {};
  return {
    automovel: String(pedido.automovel._id || pedido.automovel),
    dataInicio: fmt.dataInput(pedido.dataInicio),
    dataFim: fmt.dataInput(pedido.dataFim),
    observacoesCliente: pedido.observacoesCliente
  };
}

const index = aoErro(async (req, res) => {
  const status = (req.query.status || '').toUpperCase();
  const pedidos = await pedidoService.listar(req.session.usuario, { status });
  const resumo = await pedidoService.resumoPorStatus(req.session.usuario);
  res.render('pedidos/index', { titulo: 'Pedidos de aluguel', pedidos, status, resumo });
});

const novo = aoErro(async (req, res) => {
  const automoveis = await automovelService.listar({}, req.session.usuario);
  const v = valores(res);
  if (!v.automovel && req.query.automovel) v.automovel = req.query.automovel;
  res.render('pedidos/form', { titulo: 'Novo pedido de aluguel', pedido: null, automoveis, v });
});

const criar = aoErro(async (req, res) => {
  try {
    const pedido = await pedidoService.criar(req.body, req.session.usuario);
    req.flash('sucesso', `Pedido ${pedido.codigo} enviado! Ele está "Em análise" e será avaliado por um agente.`);
    return res.redirect(`/pedidos/${pedido._id}`);
  } catch (err) {
    return voltarComErro(req, res, err, '/pedidos/novo');
  }
});

const mostrar = aoErro(async (req, res) => {
  const pedido = await pedidoService.buscar(req.params.id, req.session.usuario);
  const indicadores = pedidoService.indicadoresFinanceiros(pedido);
  res.render('pedidos/mostrar', { titulo: `Pedido ${pedido.codigo}`, pedido, indicadores });
});

const editar = aoErro(async (req, res) => {
  const pedido = await pedidoService.buscar(req.params.id, req.session.usuario);
  if (pedido.status !== STATUS.EM_ANALISE || String(pedido.cliente._id) !== req.session.usuario.id) {
    req.flash('erro', 'Somente pedidos "Em análise" podem ser editados pelo cliente que os criou.');
    return res.redirect(`/pedidos/${pedido._id}`);
  }
  const automoveis = await automovelService.listar({}, req.session.usuario);
  return res.render('pedidos/form', { titulo: `Editar pedido ${pedido.codigo}`, pedido, automoveis, v: valores(res, pedido) });
});

const atualizar = aoErro(async (req, res) => {
  try {
    const pedido = await pedidoService.atualizar(req.params.id, req.body, req.session.usuario);
    req.flash('sucesso', `Pedido ${pedido.codigo} atualizado.`);
    return res.redirect(`/pedidos/${pedido._id}`);
  } catch (err) {
    return voltarComErro(req, res, err, `/pedidos/${req.params.id}/editar`);
  }
});

/** Fábrica para as ações de mudança de status (cancelar, confirmar, finalizar). */
function acao(executar, mensagem) {
  return aoErro(async (req, res) => {
    try {
      const pedido = await executar(req);
      req.flash('sucesso', mensagem(pedido));
    } catch (err) {
      return voltarComErro(req, res, err, `/pedidos/${req.params.id}`);
    }
    return res.redirect(`/pedidos/${req.params.id}`);
  });
}

const cancelar = acao(
  (req) => pedidoService.cancelar(req.params.id, req.session.usuario, req.body.motivo),
  (p) => `Pedido ${p.codigo} cancelado.`
);

const confirmar = acao(
  (req) => pedidoService.confirmar(req.params.id, req.session.usuario),
  (p) => `Pedido ${p.codigo} confirmado: contrato em execução. Boa viagem!`
);

const finalizar = acao(
  (req) => pedidoService.finalizar(req.params.id, req.session.usuario),
  (p) => `Pedido ${p.codigo} finalizado.`
);

module.exports = { index, novo, criar, mostrar, editar, atualizar, cancelar, confirmar, finalizar };
