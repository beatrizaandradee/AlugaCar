const pedidoService = require('../services/pedidoService');
const { aoErro, voltarComErro } = require('../helpers/http');
const { STATUS } = require('../domain/statusPedido');
const { calcularRendaTotal } = require('../domain/regras');

/** Fila de pedidos pendentes de análise financeira. */
const pendentes = aoErro(async (req, res) => {
  const pedidos = await pedidoService.listarPendentes();
  const linhas = pedidos.map((p) => ({ pedido: p, renda: calcularRendaTotal(p.cliente && p.cliente.empregos) }));
  res.render('avaliacoes/pendentes', { titulo: 'Análise financeira', linhas });
});

const nova = aoErro(async (req, res) => {
  const pedido = await pedidoService.buscar(req.params.id, req.session.usuario);
  if (pedido.status !== STATUS.EM_ANALISE) {
    req.flash('aviso', `O pedido ${pedido.codigo} não está mais "Em análise".`);
    return res.redirect(`/pedidos/${pedido._id}`);
  }
  const indicadores = pedidoService.indicadoresFinanceiros(pedido);
  return res.render('avaliacoes/form', { titulo: `Avaliar pedido ${pedido.codigo}`, pedido, indicadores, v: res.locals.old });
});

const registrar = aoErro(async (req, res) => {
  try {
    const pedido = await pedidoService.avaliar(req.params.id, req.body, req.session.usuario);
    const resultado = pedido.status === STATUS.APROVADO ? 'aprovado' : 'reprovado';
    req.flash('sucesso', `Avaliação registrada: pedido ${pedido.codigo} ${resultado}.`);
    return res.redirect(`/pedidos/${pedido._id}`);
  } catch (err) {
    return voltarComErro(req, res, err, `/pedidos/${req.params.id}/avaliacao`);
  }
});

module.exports = { pendentes, nova, registrar };
