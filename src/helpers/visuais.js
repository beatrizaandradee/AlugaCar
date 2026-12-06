/** Pequenos componentes HTML reutilizados nas views (app.locals). */
const { INFO_STATUS } = require('../domain/statusPedido');
const { ROTULOS } = require('../domain/constantes');

const escapar = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Ícone do sprite SVG (Lucide). Uso: <%- icone('car') %> */
function icone(nome, classe = '') {
  return `<svg class="icone ${escapar(classe)}" aria-hidden="true" focusable="false"><use href="/img/icones.svg#i-${escapar(nome)}"></use></svg>`;
}

/** Selo colorido de status do pedido. */
function seloStatus(status) {
  const info = INFO_STATUS[status] || { rotulo: status, cor: 'cinza' };
  return `<span class="selo selo-${info.cor}" title="${escapar(info.descricao || '')}">${escapar(info.rotulo)}</span>`;
}

const CORES_SITUACAO = { ATIVO: 'verde', QUITADO: 'azul', INADIMPLENTE: 'vermelho', CANCELADO: 'cinza' };

function seloSituacao(situacao) {
  return `<span class="selo selo-${CORES_SITUACAO[situacao] || 'cinza'}">${escapar(ROTULOS.situacaoCredito[situacao] || situacao)}</span>`;
}

module.exports = { icone, seloStatus, seloSituacao, escapar };
