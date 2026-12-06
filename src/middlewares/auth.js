const { PERFIS, TIPOS_AGENTE } = require('../domain/constantes');

/** Regra: apenas usuários cadastrados e autenticados podem utilizar o sistema. */
function autenticado(req, res, next) {
  if (req.session.usuario) return next();
  req.flash('aviso', 'Faça login para continuar.');
  if (req.method === 'GET') req.session.retornarPara = req.originalUrl;
  return res.redirect('/login');
}

function somenteVisitante(req, res, next) {
  if (req.session.usuario) return res.redirect('/painel');
  return next();
}

function negar(req, res, mensagem) {
  res.status(403);
  return res.render('erros/erro', {
    titulo: 'Acesso negado',
    codigo: 403,
    mensagem: mensagem || 'Seu perfil não tem permissão para acessar esta página.'
  });
}

/** Autorização por perfil (Cliente / Agente). */
function exigirPerfil(...perfis) {
  return (req, res, next) => {
    const { usuario } = req.session;
    if (usuario && perfis.includes(usuario.perfil)) return next();
    return negar(req, res);
  };
}

/** Restringe ao agente do tipo Banco (concessão de crédito). */
function exigirBanco(req, res, next) {
  const { usuario } = req.session;
  if (usuario && usuario.perfil === PERFIS.AGENTE && usuario.tipo === TIPOS_AGENTE.BANCO) return next();
  return negar(req, res, 'Somente agentes do tipo Banco podem gerenciar contratos de crédito.');
}

/** Agente acessa qualquer cliente; cliente acessa apenas o próprio cadastro. */
function agenteOuProprioCliente(req, res, next) {
  const { usuario } = req.session;
  if (usuario && (usuario.perfil === PERFIS.AGENTE || usuario.id === req.params.id)) return next();
  return negar(req, res, 'Você só pode acessar o seu próprio cadastro.');
}

module.exports = { autenticado, somenteVisitante, exigirPerfil, exigirBanco, agenteOuProprioCliente };
