/**
 * Mensagens "flash" (exibidas uma única vez após um redirect) e
 * repopulação de formulários com os dados digitados ("old input").
 */
function flash(req, res, next) {
  req.flash = (tipo, mensagem) => {
    req.session.flash = req.session.flash || [];
    req.session.flash.push({ tipo, mensagem });
  };

  res.locals.mensagens = req.session.flash || [];
  res.locals.old = req.session.old || {};
  delete req.session.flash;
  delete req.session.old;
  next();
}

module.exports = flash;
