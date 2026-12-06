const { Router } = require('express');

const { autenticado, somenteVisitante, exigirPerfil, exigirBanco, agenteOuProprioCliente } = require('../middlewares/auth');
const { PERFIS } = require('../domain/constantes');

const auth = require('../controllers/authController');
const painel = require('../controllers/painelController');
const clientes = require('../controllers/clienteController');
const agentes = require('../controllers/agenteController');
const automoveis = require('../controllers/automovelController');
const pedidos = require('../controllers/pedidoController');
const avaliacoes = require('../controllers/avaliacaoController');
const contratos = require('../controllers/contratoController');

const router = Router();
const soCliente = exigirPerfil(PERFIS.CLIENTE);
const soAgente = exigirPerfil(PERFIS.AGENTE);

/* ------------------------- públicas ------------------------- */
router.get('/', painel.inicio);
router.get('/login', somenteVisitante, auth.formLogin);
router.post('/login', somenteVisitante, auth.login);
router.get('/cadastro', somenteVisitante, auth.formCadastro);
router.post('/cadastro/cliente', somenteVisitante, auth.cadastrarCliente);
router.post('/cadastro/agente', somenteVisitante, auth.cadastrarAgente);

/* ---------- a partir daqui, somente usuários autenticados ---------- */
router.use(autenticado);

router.post('/logout', auth.logout);
router.get('/painel', painel.painel);
router.get('/minha-conta', (req, res) => {
  const { usuario } = req.session;
  res.redirect(usuario.perfil === PERFIS.AGENTE ? `/agentes/${usuario.id}` : `/clientes/${usuario.id}`);
});

/* Clientes: agentes gerenciam todos; o cliente gerencia o próprio cadastro */
router.get('/clientes', soAgente, clientes.index);
router.get('/clientes/novo', soAgente, clientes.novo);
router.post('/clientes', soAgente, clientes.criar);
router.get('/clientes/:id', agenteOuProprioCliente, clientes.mostrar);
router.get('/clientes/:id/editar', agenteOuProprioCliente, clientes.editar);
router.put('/clientes/:id', agenteOuProprioCliente, clientes.atualizar);
router.delete('/clientes/:id', agenteOuProprioCliente, clientes.excluir);

/* Agentes (empresas e bancos) */
router.get('/agentes', soAgente, agentes.index);
router.get('/agentes/novo', soAgente, agentes.novo);
router.post('/agentes', soAgente, agentes.criar);
router.get('/agentes/:id', soAgente, agentes.mostrar);
router.get('/agentes/:id/editar', soAgente, agentes.editar);
router.put('/agentes/:id', soAgente, agentes.atualizar);
router.delete('/agentes/:id', soAgente, agentes.excluir);

/* Automóveis */
router.get('/automoveis', automoveis.index);
router.get('/automoveis/novo', automoveis.novo);
router.post('/automoveis', automoveis.criar);
router.get('/automoveis/:id', automoveis.mostrar);
router.get('/automoveis/:id/editar', automoveis.editar);
router.put('/automoveis/:id', automoveis.atualizar);
router.delete('/automoveis/:id', automoveis.excluir);

/* Pedidos de aluguel */
router.get('/pedidos', pedidos.index);
router.get('/pedidos/novo', soCliente, pedidos.novo);
router.post('/pedidos', soCliente, pedidos.criar);
router.get('/pedidos/:id', pedidos.mostrar);
router.get('/pedidos/:id/editar', soCliente, pedidos.editar);
router.put('/pedidos/:id', soCliente, pedidos.atualizar);
router.post('/pedidos/:id/cancelar', soCliente, pedidos.cancelar);
router.post('/pedidos/:id/confirmar', soCliente, pedidos.confirmar);
router.post('/pedidos/:id/finalizar', soAgente, pedidos.finalizar);

/* Avaliação financeira (somente agentes) */
router.get('/avaliacoes', soAgente, avaliacoes.pendentes);
router.get('/pedidos/:id/avaliacao', soAgente, avaliacoes.nova);
router.post('/pedidos/:id/avaliacao', soAgente, avaliacoes.registrar);

/* Contratos de crédito: consulta para todos; gestão somente por bancos */
router.get('/contratos', contratos.index);
router.get('/contratos/novo', exigirBanco, contratos.novo);
router.post('/contratos', exigirBanco, contratos.criar);
router.get('/contratos/:id', contratos.mostrar);
router.get('/contratos/:id/editar', exigirBanco, contratos.editar);
router.put('/contratos/:id', exigirBanco, contratos.atualizar);
router.delete('/contratos/:id', exigirBanco, contratos.excluir);

module.exports = router;
