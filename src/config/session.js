const session = require('express-session');
const MongoStore = require('connect-mongo');

/**
 * Sessões HTTP persistidas no próprio MongoDB (coleção "sessoes"),
 * para que o login sobreviva a reinicializações do servidor.
 */
function criarMiddlewareSessao() {
  const producao = process.env.NODE_ENV === 'production';
  return session({
    name: 'alugacar.sid',
    secret: process.env.SESSION_SECRET || 'segredo-de-desenvolvimento',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
      collectionName: 'sessoes',
      ttl: 60 * 60 * 8 // 8 horas
    }),
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: producao,
      maxAge: 1000 * 60 * 60 * 8
    }
  });
}

module.exports = { criarMiddlewareSessao };
