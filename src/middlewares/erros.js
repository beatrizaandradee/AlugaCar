const { mensagemDeErro } = require('../helpers/http');

function naoEncontrado(req, res) {
  res.status(404).render('erros/erro', {
    titulo: 'Página não encontrada',
    codigo: 404,
    mensagem: 'O endereço acessado não existe ou foi removido.'
  });
}

// eslint-disable-next-line no-unused-vars
function tratarErro(err, req, res, next) {
  const mensagemConhecida = mensagemDeErro(err);
  const status = err.status || (mensagemConhecida ? 400 : 500);
  if (status >= 500) console.error('[erro]', err);
  res.status(status).render('erros/erro', {
    titulo: status === 404 ? 'Não encontrado' : status === 403 ? 'Acesso negado' : 'Algo deu errado',
    codigo: status,
    mensagem: mensagemConhecida || 'Ocorreu um erro inesperado. Tente novamente em instantes.'
  });
}

module.exports = { naoEncontrado, tratarErro };
