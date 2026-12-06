const mongoose = require('mongoose');
const { ErroAplicacao } = require('../domain/erros');

const CAMPOS_SENSIVEIS = ['senha', 'confirmacaoSenha', '_csrf', '_method'];

const MENSAGENS_DUPLICIDADE = {
  email: 'Já existe um usuário cadastrado com este e-mail.',
  cpf: 'Já existe um cliente cadastrado com este CPF.',
  cnpj: 'Já existe um agente cadastrado com este CNPJ.',
  placa: 'Já existe um automóvel com esta placa.',
  matricula: 'Já existe um automóvel com esta matrícula (RENAVAM).',
  pedido: 'Este pedido já possui um contrato de crédito.'
};

/** Envolve handlers async para que erros cheguem ao middleware de erros (Express 4). */
function aoErro(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

/** Traduz erros conhecidos em uma mensagem amigável; retorna null para erros inesperados. */
function mensagemDeErro(err) {
  if (err instanceof ErroAplicacao) return err.message;
  if (err instanceof mongoose.Error.ValidationError) {
    return Object.values(err.errors).map((e) => (e instanceof mongoose.Error.CastError ? `Valor inválido para "${e.path}".` : e.message)).join(' ');
  }
  if (err instanceof mongoose.Error.CastError) return 'Identificador ou valor inválido.';
  if (err instanceof mongoose.Error.VersionError) {
    return 'Este registro foi alterado por outro usuário enquanto você o editava. Recarregue a página e tente novamente.';
  }
  if (err && err.code === 11000) {
    const campo = Object.keys(err.keyPattern || err.keyValue || {})[0];
    return MENSAGENS_DUPLICIDADE[campo] || 'Registro duplicado.';
  }
  return null;
}

/** Guarda a mensagem e os dados digitados e volta para o formulário. */
function voltarComErro(req, res, err, destino) {
  const mensagem = mensagemDeErro(err);
  if (!mensagem) throw err;
  req.flash('erro', mensagem);
  const old = { ...req.body };
  CAMPOS_SENSIVEIS.forEach((c) => delete old[c]);
  req.session.old = old;
  return res.redirect(destino);
}

module.exports = { aoErro, mensagemDeErro, voltarComErro };
