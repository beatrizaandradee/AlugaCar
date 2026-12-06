const usuarioService = require('../services/usuarioService');
const pedidoService = require('../services/pedidoService');
const { aoErro, voltarComErro } = require('../helpers/http');
const { PERFIS } = require('../domain/constantes');

/** Valores do formulário: o que o usuário digitou (após erro) ou o registro salvo. */
function valores(res, doc) {
  if (Object.keys(res.locals.old).length) return res.locals.old;
  return doc ? doc.toObject({ virtuals: true }) : {};
}

const index = aoErro(async (req, res) => {
  const busca = (req.query.busca || '').trim();
  const clientes = await usuarioService.listarClientes({ busca });
  res.render('clientes/index', { titulo: 'Clientes', clientes, busca });
});

const novo = (req, res) => {
  res.render('clientes/form', { titulo: 'Novo cliente', cliente: null, v: valores(res) });
};

const criar = aoErro(async (req, res) => {
  try {
    const cliente = await usuarioService.criarCliente(req.body);
    req.flash('sucesso', `Cliente ${cliente.nome} cadastrado com sucesso.`);
    return res.redirect(`/clientes/${cliente._id}`);
  } catch (err) {
    return voltarComErro(req, res, err, '/clientes/novo');
  }
});

const mostrar = aoErro(async (req, res) => {
  const cliente = await usuarioService.buscarCliente(req.params.id);
  const visaoDoCliente = { id: String(cliente._id), perfil: PERFIS.CLIENTE };
  const pedidos = await pedidoService.listar(visaoDoCliente);
  res.render('clientes/mostrar', { titulo: cliente.nome, cliente, pedidos });
});

const editar = aoErro(async (req, res) => {
  const cliente = await usuarioService.buscarCliente(req.params.id);
  res.render('clientes/form', { titulo: 'Editar cliente', cliente, v: valores(res, cliente) });
});

const atualizar = aoErro(async (req, res) => {
  try {
    const cliente = await usuarioService.atualizarCliente(req.params.id, req.body);
    if (req.session.usuario.id === String(cliente._id)) {
      req.session.usuario = usuarioService.dadosSessao(cliente);
    }
    req.flash('sucesso', 'Dados do cliente atualizados.');
    return res.redirect(`/clientes/${cliente._id}`);
  } catch (err) {
    return voltarComErro(req, res, err, `/clientes/${req.params.id}/editar`);
  }
});

const excluir = aoErro(async (req, res) => {
  try {
    const cliente = await usuarioService.excluirCliente(req.params.id);
    if (req.session.usuario.id === String(cliente._id)) {
      // o próprio cliente excluiu a conta: encerra a sessão
      return req.session.regenerate(() => {
        req.flash('sucesso', 'Sua conta foi excluída. Sentiremos sua falta!');
        res.redirect('/login');
      });
    }
    req.flash('sucesso', `Cliente ${cliente.nome} excluído.`);
    return res.redirect('/clientes');
  } catch (err) {
    return voltarComErro(req, res, err, `/clientes/${req.params.id}`);
  }
});

module.exports = { index, novo, criar, mostrar, editar, atualizar, excluir };
