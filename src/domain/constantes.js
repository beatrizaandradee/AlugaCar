/**
 * Enumerações do domínio. Mantidas em um único lugar para que models,
 * services, views e testes usem exatamente os mesmos valores.
 */

const PERFIS = Object.freeze({
  CLIENTE: 'Cliente',
  AGENTE: 'Agente'
});

const TIPOS_AGENTE = Object.freeze({
  EMPRESA: 'EMPRESA',
  BANCO: 'BANCO'
});

const TIPOS_PROPRIETARIO = Object.freeze({
  CLIENTE: 'CLIENTE',
  EMPRESA: 'EMPRESA',
  BANCO: 'BANCO'
});

const PARECERES = Object.freeze({
  APROVADO: 'APROVADO',
  REPROVADO: 'REPROVADO'
});

const SITUACOES_CREDITO = Object.freeze({
  ATIVO: 'ATIVO',
  QUITADO: 'QUITADO',
  INADIMPLENTE: 'INADIMPLENTE',
  CANCELADO: 'CANCELADO'
});

const ROTULOS = Object.freeze({
  tipoAgente: { EMPRESA: 'Empresa', BANCO: 'Banco' },
  tipoProprietario: { CLIENTE: 'Cliente', EMPRESA: 'Empresa', BANCO: 'Banco' },
  parecer: { APROVADO: 'Aprovado', REPROVADO: 'Reprovado' },
  situacaoCredito: {
    ATIVO: 'Ativo',
    QUITADO: 'Quitado',
    INADIMPLENTE: 'Inadimplente',
    CANCELADO: 'Cancelado'
  }
});

/** Regra de negócio: um cliente pode ter no máximo 3 vínculos empregatícios. */
const MAX_EMPREGOS = 3;

/** Limite de comprometimento de renda usado como indicador na análise financeira. */
const LIMITE_COMPROMETIMENTO_RENDA = 0.3;

module.exports = {
  PERFIS,
  TIPOS_AGENTE,
  TIPOS_PROPRIETARIO,
  PARECERES,
  SITUACOES_CREDITO,
  ROTULOS,
  MAX_EMPREGOS,
  LIMITE_COMPROMETIMENTO_RENDA
};
