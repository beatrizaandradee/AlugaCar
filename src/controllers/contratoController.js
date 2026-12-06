const contratoService = require('../services/contratoService');
const { aoErro, voltarComErro } = require('../helpers/http');
const { PERFIS, TIPOS_AGENTE } = require('../domain/constantes');

function valores(res, contrato) {
  if (Object.keys(res.locals.old).length) return res.locals.old;
  if (!contrato) return {};
  return {
    pedido: String(contrato.pedido._id || contrato.pedido),
    valorFinanciado: contrato.valorFinanciado,
    prazoMeses: contrato.prazoMeses,
    taxaJurosMensal: contrato.taxaJurosMensal,
    situacao: contrato.situacao,
    observacao: contrato.observacao
  };
}

const index = aoErro(async (req, res) => {
  const contratos = await contratoService.listar(req.session.usuario);
  res.render('contratos/index', { titulo: 'Contratos de crédito', contratos });
});

const novo = aoErro(async (req, res) => {
  const pedidos = await contratoService.pedidosElegiveis();
  const v = valores(res);
  if (!v.pedido && req.query.pedido) v.pedido = req.query.pedido;
  res.render('contratos/form', { titulo: 'Conceder crédito', contrato: null, pedidos, v });
});

const criar = aoErro(async (req, res) => {
  try {
    const contrato = await contratoService.criar(req.body, req.session.usuario);
    req.flash('sucesso', `Contrato de crédito ${contrato.codigo} concedido.`);
    return res.redirect(`/contratos/${contrato._id}`);
  } catch (err) {
    return voltarComErro(req, res, err, '/contratos/novo');
  }
});

const mostrar = aoErro(async (req, res) => {
  const contrato = await contratoService.buscar(req.params.id, req.session.usuario);
  const { usuario } = req.session;
  const podeGerenciar = usuario.perfil === PERFIS.AGENTE
    && usuario.tipo === TIPOS_AGENTE.BANCO
    && String(contrato.banco._id) === usuario.id;
  res.render('contratos/mostrar', { titulo: `Contrato ${contrato.codigo}`, contrato, podeGerenciar });
});

const editar = aoErro(async (req, res) => {
  const contrato = await contratoService.buscar(req.params.id, req.session.usuario);
  if (String(contrato.banco._id) !== req.session.usuario.id) {
    req.flash('erro', 'Somente o banco que concedeu o crédito pode editar este contrato.');
    return res.redirect(`/contratos/${contrato._id}`);
  }
  return res.render('contratos/form', { titulo: `Editar contrato ${contrato.codigo}`, contrato, pedidos: [], v: valores(res, contrato) });
});

const atualizar = aoErro(async (req, res) => {
  try {
    const contrato = await contratoService.atualizar(req.params.id, req.body, req.session.usuario);
    req.flash('sucesso', `Contrato ${contrato.codigo} atualizado.`);
    return res.redirect(`/contratos/${contrato._id}`);
  } catch (err) {
    return voltarComErro(req, res, err, `/contratos/${req.params.id}/editar`);
  }
});

const excluir = aoErro(async (req, res) => {
  try {
    const contrato = await contratoService.excluir(req.params.id, req.session.usuario);
    req.flash('sucesso', `Contrato ${contrato.codigo} excluído.`);
    return res.redirect('/contratos');
  } catch (err) {
    return voltarComErro(req, res, err, `/contratos/${req.params.id}`);
  }
});

module.exports = { index, novo, criar, mostrar, editar, atualizar, excluir };
