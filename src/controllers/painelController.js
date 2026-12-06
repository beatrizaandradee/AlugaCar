const pedidoService = require('../services/pedidoService');
const automovelService = require('../services/automovelService');
const contratoService = require('../services/contratoService');
const { aoErro } = require('../helpers/http');
const { PERFIS, TIPOS_AGENTE } = require('../domain/constantes');

const inicio = (req, res) => {
  if (req.session.usuario) return res.redirect('/painel');
  return res.render('home', { titulo: 'Aluguel de automóveis sem complicação' });
};

const painel = aoErro(async (req, res) => {
  const { usuario } = req.session;
  const resumo = await pedidoService.resumoPorStatus(usuario);

  if (usuario.perfil === PERFIS.CLIENTE) {
    const [pedidos, disponiveis] = await Promise.all([
      pedidoService.listar(usuario),
      automovelService.listarDisponiveisHoje()
    ]);
    return res.render('painel', {
      titulo: 'Meu painel',
      resumo,
      pedidos: pedidos.slice(0, 5),
      disponiveis: disponiveis.slice(0, 4),
      pendentes: [],
      resumoBanco: null
    });
  }

  const pendentes = await pedidoService.listarPendentes();
  const resumoBanco = usuario.tipo === TIPOS_AGENTE.BANCO ? await contratoService.resumoBanco(usuario) : null;
  return res.render('painel', {
    titulo: 'Painel do agente',
    resumo,
    pedidos: [],
    disponiveis: [],
    pendentes: pendentes.slice(0, 6),
    resumoBanco
  });
});

module.exports = { inicio, painel };
