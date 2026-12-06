const usuarioService = require('../services/usuarioService');
const { aoErro, voltarComErro } = require('../helpers/http');
const { PERFIS } = require('../domain/constantes');

/** Regenera a sessão no login (evita "session fixation") e guarda o usuário. */
function iniciarSessao(req, usuario) {
  return new Promise((resolve, reject) => {
    const retornarPara = req.session.retornarPara;
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.usuario = usuarioService.dadosSessao(usuario);
      return resolve(retornarPara);
    });
  });
}

const formLogin = (req, res) => {
  res.render('auth/login', { titulo: 'Entrar' });
};

const login = aoErro(async (req, res) => {
  try {
    const usuario = await usuarioService.autenticar(req.body.email, req.body.senha);
    const retornarPara = await iniciarSessao(req, usuario);
    req.flash('sucesso', `Bem-vindo(a), ${usuario.nome.split(' ')[0]}!`);
    const destinoSeguro = typeof retornarPara === 'string' && retornarPara.startsWith('/') && !retornarPara.startsWith('//');
    return res.redirect(destinoSeguro ? retornarPara : '/painel');
  } catch (err) {
    return voltarComErro(req, res, err, '/login');
  }
});

const logout = (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('alugacar.sid');
    return res.redirect('/login?saiu=1');
  });
};

const formCadastro = (req, res) => {
  const perfil = req.query.perfil === 'agente' ? PERFIS.AGENTE : PERFIS.CLIENTE;
  res.render('auth/cadastro', { titulo: 'Criar conta', perfil });
};

const cadastrarCliente = aoErro(async (req, res) => {
  try {
    const cliente = await usuarioService.criarCliente(req.body);
    await iniciarSessao(req, cliente);
    req.flash('sucesso', 'Cadastro realizado com sucesso! Você já pode solicitar seus aluguéis.');
    return res.redirect('/painel');
  } catch (err) {
    return voltarComErro(req, res, err, '/cadastro?perfil=cliente');
  }
});

const cadastrarAgente = aoErro(async (req, res) => {
  try {
    const agente = await usuarioService.criarAgente(req.body);
    await iniciarSessao(req, agente);
    req.flash('sucesso', 'Agente cadastrado com sucesso! Os pedidos pendentes já estão disponíveis para análise.');
    return res.redirect('/painel');
  } catch (err) {
    return voltarComErro(req, res, err, '/cadastro?perfil=agente');
  }
});

module.exports = { formLogin, login, logout, formCadastro, cadastrarCliente, cadastrarAgente, iniciarSessao };
