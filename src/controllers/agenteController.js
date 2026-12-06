const usuarioService = require('../services/usuarioService');
const { Pedido, ContratoCredito } = require('../models');
const { aoErro, voltarComErro } = require('../helpers/http');

function valores(res, doc) {
  if (Object.keys(res.locals.old).length) return res.locals.old;
  return doc ? doc.toObject({ virtuals: true }) : {};
}

const index = aoErro(async (req, res) => {
  const tipo = (req.query.tipo || '').toUpperCase();
  const agentes = await usuarioService.listarAgentes({ tipo });
  res.render('agentes/index', { titulo: 'Agentes', agentes, tipo });
});

const novo = (req, res) => {
  res.render('agentes/form', { titulo: 'Novo agente', agente: null, v: valores(res) });
};

const criar = aoErro(async (req, res) => {
  try {
    const agente = await usuarioService.criarAgente(req.body);
    req.flash('sucesso', `Agente ${agente.nome} cadastrado com sucesso.`);
    return res.redirect(`/agentes/${agente._id}`);
  } catch (err) {
    return voltarComErro(req, res, err, '/agentes/novo');
  }
});

const mostrar = aoErro(async (req, res) => {
  const agente = await usuarioService.buscarAgente(req.params.id);
  const [avaliacoes, contratos] = await Promise.all([
    Pedido.countDocuments({ 'avaliacao.agente': agente._id }),
    ContratoCredito.countDocuments({ banco: agente._id })
  ]);
  res.render('agentes/mostrar', { titulo: agente.nome, agente, estatisticas: { avaliacoes, contratos } });
});

const editar = aoErro(async (req, res) => {
  const agente = await usuarioService.buscarAgente(req.params.id);
  if (String(agente._id) !== req.session.usuario.id) {
    req.flash('erro', 'Um agente só pode editar o próprio cadastro.');
    return res.redirect(`/agentes/${agente._id}`);
  }
  return res.render('agentes/form', { titulo: 'Editar agente', agente, v: valores(res, agente) });
});

const atualizar = aoErro(async (req, res) => {
  try {
    const agente = await usuarioService.atualizarAgente(req.params.id, req.body, req.session.usuario);
    req.session.usuario = usuarioService.dadosSessao(agente);
    req.flash('sucesso', 'Cadastro do agente atualizado.');
    return res.redirect(`/agentes/${agente._id}`);
  } catch (err) {
    return voltarComErro(req, res, err, `/agentes/${req.params.id}/editar`);
  }
});

const excluir = aoErro(async (req, res) => {
  try {
    await usuarioService.excluirAgente(req.params.id, req.session.usuario);
    return req.session.regenerate(() => {
      req.flash('sucesso', 'Cadastro de agente excluído.');
      res.redirect('/login');
    });
  } catch (err) {
    return voltarComErro(req, res, err, `/agentes/${req.params.id}`);
  }
});

module.exports = { index, novo, criar, mostrar, editar, atualizar, excluir };
