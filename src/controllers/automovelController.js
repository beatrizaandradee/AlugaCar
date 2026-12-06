const automovelService = require('../services/automovelService');
const usuarioService = require('../services/usuarioService');
const { aoErro, voltarComErro } = require('../helpers/http');
const { PERFIS } = require('../domain/constantes');

function valores(res, doc) {
  if (Object.keys(res.locals.old).length) return res.locals.old;
  if (!doc) return {};
  const obj = doc.toObject({ virtuals: true });
  obj.proprietario = String(doc.proprietario._id || doc.proprietario);
  return obj;
}

async function proprietariosPara(usuario) {
  return usuario.perfil === PERFIS.AGENTE ? usuarioService.listarPossiveisProprietarios() : [];
}

const index = aoErro(async (req, res) => {
  const filtros = {
    busca: (req.query.busca || '').trim(),
    tipoProprietario: (req.query.tipoProprietario || '').toUpperCase(),
    somenteDoUsuario: req.query.meus === '1'
  };
  const automoveis = await automovelService.listar(filtros, req.session.usuario);
  res.render('automoveis/index', { titulo: 'Automóveis', automoveis, filtros });
});

const novo = aoErro(async (req, res) => {
  const proprietarios = await proprietariosPara(req.session.usuario);
  res.render('automoveis/form', { titulo: 'Novo automóvel', automovel: null, v: valores(res), proprietarios });
});

const criar = aoErro(async (req, res) => {
  try {
    const automovel = await automovelService.criar(req.body, req.session.usuario);
    req.flash('sucesso', `${automovel.marca} ${automovel.modelo} cadastrado com sucesso.`);
    return res.redirect(`/automoveis/${automovel._id}`);
  } catch (err) {
    return voltarComErro(req, res, err, '/automoveis/novo');
  }
});

const mostrar = aoErro(async (req, res) => {
  const automovel = await automovelService.buscar(req.params.id);
  const agenda = await automovelService.agenda(automovel._id);
  const { usuario } = req.session;
  const podeGerenciar = usuario.perfil === PERFIS.AGENTE || String(automovel.proprietario._id) === usuario.id;
  res.render('automoveis/mostrar', { titulo: `${automovel.marca} ${automovel.modelo}`, automovel, agenda, podeGerenciar });
});

const editar = aoErro(async (req, res) => {
  const automovel = await automovelService.buscar(req.params.id);
  automovelService.assegurarPodeGerenciar(automovel, req.session.usuario);
  const proprietarios = await proprietariosPara(req.session.usuario);
  res.render('automoveis/form', { titulo: 'Editar automóvel', automovel, v: valores(res, automovel), proprietarios });
});

const atualizar = aoErro(async (req, res) => {
  try {
    const automovel = await automovelService.atualizar(req.params.id, req.body, req.session.usuario);
    req.flash('sucesso', 'Automóvel atualizado.');
    return res.redirect(`/automoveis/${automovel._id}`);
  } catch (err) {
    return voltarComErro(req, res, err, `/automoveis/${req.params.id}/editar`);
  }
});

const excluir = aoErro(async (req, res) => {
  try {
    const automovel = await automovelService.excluir(req.params.id, req.session.usuario);
    req.flash('sucesso', `${automovel.marca} ${automovel.modelo} excluído.`);
    return res.redirect('/automoveis');
  } catch (err) {
    return voltarComErro(req, res, err, `/automoveis/${req.params.id}`);
  }
});

module.exports = { index, novo, criar, mostrar, editar, atualizar, excluir };
