/**
 * Erros de domínio. Os controllers os convertem em mensagens amigáveis
 * (flash) e o middleware de erros os converte no status HTTP adequado.
 */

class ErroAplicacao extends Error {
  constructor(mensagem, status) {
    super(mensagem);
    this.name = this.constructor.name;
    this.status = status;
  }
}

/** Violação de regra de negócio (HTTP 422). */
class RegraNegocioError extends ErroAplicacao {
  constructor(mensagem) {
    super(mensagem, 422);
  }
}

/** Recurso inexistente (HTTP 404). */
class NaoEncontradoError extends ErroAplicacao {
  constructor(mensagem = 'Registro não encontrado.') {
    super(mensagem, 404);
  }
}

/** Usuário autenticado sem permissão para a operação (HTTP 403). */
class AcessoNegadoError extends ErroAplicacao {
  constructor(mensagem = 'Você não tem permissão para realizar esta operação.') {
    super(mensagem, 403);
  }
}

module.exports = { ErroAplicacao, RegraNegocioError, NaoEncontradoError, AcessoNegadoError };
