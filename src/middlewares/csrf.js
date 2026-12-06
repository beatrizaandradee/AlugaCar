const crypto = require('crypto');

const METODOS_SEGUROS = ['GET', 'HEAD', 'OPTIONS'];

/**
 * Proteção CSRF (padrão "synchronizer token"): cada sessão recebe um token
 * aleatório, incluído em todos os formulários (partials/csrf.ejs) e conferido
 * em toda requisição que altera dados.
 */
function csrf(req, res, next) {
  if (!req.session.csrfToken) req.session.csrfToken = crypto.randomBytes(24).toString('hex');
  res.locals.csrfToken = req.session.csrfToken;

  if (METODOS_SEGUROS.includes(req.method)) return next();

  const enviado = Buffer.from(String((req.body && req.body._csrf) || req.get('x-csrf-token') || ''));
  const esperado = Buffer.from(req.session.csrfToken);
  const valido = enviado.length === esperado.length && crypto.timingSafeEqual(enviado, esperado);
  if (valido) return next();

  res.status(403);
  return res.render('erros/erro', {
    titulo: 'Sessão expirada',
    codigo: 403,
    mensagem: 'O formulário expirou ou é inválido. Volte, recarregue a página e tente novamente.'
  });
}

module.exports = csrf;
