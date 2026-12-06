/**
 * Máquina de estados do Pedido de Aluguel.
 *
 *   EM_ANALISE ──(agente aprova)──────► APROVADO ──(cliente confirma)──► CONTRATO_EM_EXECUCAO ──(agente)──► FINALIZADO
 *       │  └────(agente reprova)──────► REPROVADO
 *       └───────(cliente cancela)─────► CANCELADO ◄──(cliente cancela)── APROVADO
 *
 * Estados finais: REPROVADO, CANCELADO e FINALIZADO.
 * Garante a regra "um pedido cancelado não pode ser aprovado ou colocado em execução".
 */

const STATUS = Object.freeze({
  EM_ANALISE: 'EM_ANALISE',
  APROVADO: 'APROVADO',
  REPROVADO: 'REPROVADO',
  CANCELADO: 'CANCELADO',
  CONTRATO_EM_EXECUCAO: 'CONTRATO_EM_EXECUCAO',
  FINALIZADO: 'FINALIZADO'
});

const INFO_STATUS = Object.freeze({
  EM_ANALISE: { rotulo: 'Em análise', cor: 'amarelo', descricao: 'Pedido criado pelo cliente e aguardando avaliação.' },
  APROVADO: { rotulo: 'Aprovado', cor: 'verde', descricao: 'Pedido aprovado financeiramente pelo agente.' },
  REPROVADO: { rotulo: 'Reprovado', cor: 'vermelho', descricao: 'Pedido recusado na análise financeira.' },
  CANCELADO: { rotulo: 'Cancelado', cor: 'cinza', descricao: 'Pedido cancelado pelo cliente.' },
  CONTRATO_EM_EXECUCAO: { rotulo: 'Contrato em execução', cor: 'azul', descricao: 'Pedido aprovado e confirmado para execução do contrato.' },
  FINALIZADO: { rotulo: 'Finalizado', cor: 'roxo', descricao: 'Aluguel encerrado e veículo devolvido (status adicional).' }
});

/** Transições permitidas: estado atual -> estados de destino possíveis. */
const TRANSICOES = Object.freeze({
  EM_ANALISE: [STATUS.APROVADO, STATUS.REPROVADO, STATUS.CANCELADO],
  APROVADO: [STATUS.CONTRATO_EM_EXECUCAO, STATUS.CANCELADO],
  CONTRATO_EM_EXECUCAO: [STATUS.FINALIZADO],
  REPROVADO: [],
  CANCELADO: [],
  FINALIZADO: []
});

/** Status em que o pedido "ocupa" o automóvel no período solicitado. */
const STATUS_QUE_OCUPAM_VEICULO = Object.freeze([STATUS.APROVADO, STATUS.CONTRATO_EM_EXECUCAO]);

/** Status em que o pedido ainda está "vivo" (impede excluir cliente/automóvel). */
const STATUS_ATIVOS = Object.freeze([STATUS.EM_ANALISE, STATUS.APROVADO, STATUS.CONTRATO_EM_EXECUCAO]);

/** Status em que é possível vincular um contrato de crédito. */
const STATUS_ACEITAM_CONTRATO = Object.freeze([STATUS.APROVADO, STATUS.CONTRATO_EM_EXECUCAO]);

function podeTransitar(atual, destino) {
  return Boolean(TRANSICOES[atual] && TRANSICOES[atual].includes(destino));
}

function ehFinal(status) {
  return Array.isArray(TRANSICOES[status]) && TRANSICOES[status].length === 0;
}

function rotuloStatus(status) {
  return INFO_STATUS[status] ? INFO_STATUS[status].rotulo : status;
}

module.exports = {
  STATUS,
  INFO_STATUS,
  TRANSICOES,
  STATUS_QUE_OCUPAM_VEICULO,
  STATUS_ATIVOS,
  STATUS_ACEITAM_CONTRATO,
  podeTransitar,
  ehFinal,
  rotuloStatus
};
