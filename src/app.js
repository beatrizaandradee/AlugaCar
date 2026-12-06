const path = require('path');
const express = require('express');
const methodOverride = require('method-override');

const { criarMiddlewareSessao } = require('./config/session');
const flash = require('./middlewares/flash');
const csrf = require('./middlewares/csrf');
const { naoEncontrado, tratarErro } = require('./middlewares/erros');
const rotas = require('./routes');
const fmt = require('./helpers/formatadores');
const visuais = require('./helpers/visuais');
const { INFO_STATUS, STATUS } = require('./domain/statusPedido');
const { PERFIS, TIPOS_AGENTE, ROTULOS, MAX_EMPREGOS, LIMITE_COMPROMETIMENTO_RENDA } = require('./domain/constantes');

/**
 * Monta a aplicação Express (camada de entrada do MVC).
 * A criação da sessão pode ser substituída nos testes.
 */
function criarApp({ middlewareSessao = criarMiddlewareSessao() } = {}) {
  const app = express();

  // View (V do MVC): templates EJS renderizados no servidor
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));
  app.disable('x-powered-by');

  // Helpers e enumerações disponíveis em todas as views
  Object.assign(app.locals, {
    fmt,
    ...visuais,
    STATUS,
    INFO_STATUS,
    PERFIS,
    TIPOS_AGENTE,
    ROTULOS,
    MAX_EMPREGOS,
    LIMITE_COMPROMETIMENTO_RENDA,
    nomeSistema: 'AlugaCar'
  });

  // Cabeçalhos básicos de segurança
  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'same-origin'
    });
    next();
  });

  app.use(express.static(path.join(__dirname, '..', 'public'), { maxAge: '1h' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));

  // Formulários HTML só enviam GET/POST: o campo oculto _method permite PUT/DELETE (REST)
  app.use(
    methodOverride((req) => {
      if (req.body && typeof req.body === 'object' && '_method' in req.body) {
        const metodo = req.body._method;
        delete req.body._method;
        return metodo;
      }
      return undefined;
    })
  );

  app.use(middlewareSessao);
  app.use(flash);

  // Usuário logado e rota atual disponíveis nas views
  app.use((req, res, next) => {
    res.locals.usuarioLogado = req.session.usuario || null;
    res.locals.caminhoAtual = req.path;
    res.locals.query = req.query;
    next();
  });

  app.use(csrf);

  // Controllers (C do MVC) organizados por rotas
  app.use(rotas);

  app.use(naoEncontrado);
  app.use(tratarErro);

  return app;
}

module.exports = criarApp;
