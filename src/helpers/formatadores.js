/** Funções de formatação disponíveis em todas as views (app.locals.fmt). */

const moedaBR = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const numeroBR = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

function moeda(valor) {
  return moedaBR.format(Number(valor) || 0);
}

function numero(valor) {
  return numeroBR.format(Number(valor) || 0);
}

function percentual(valor, casas = 1) {
  if (valor === null || valor === undefined || Number.isNaN(Number(valor))) return '—';
  return `${(Number(valor) * 100).toFixed(casas).replace('.', ',')}%`;
}

/** Datas "de calendário" (início/fim do aluguel) são guardadas em UTC. */
function data(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

/** Data e hora de eventos (criação, avaliação), no fuso de Brasília. */
function dataHora(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/** Valor para <input type="date"> (AAAA-MM-DD). */
function dataInput(valor) {
  if (!valor) return '';
  if (typeof valor === 'string') return valor;
  return new Date(valor).toISOString().slice(0, 10);
}

function cpf(v) {
  const d = String(v || '').replace(/\D/g, '');
  return d.length === 11 ? d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : v || '';
}

function cnpj(v) {
  const d = String(v || '').replace(/\D/g, '');
  return d.length === 14 ? d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5') : v || '';
}

function cep(v) {
  const d = String(v || '').replace(/\D/g, '');
  return d.length === 8 ? d.replace(/(\d{5})(\d{3})/, '$1-$2') : v || '';
}

function placa(v) {
  const p = String(v || '').toUpperCase();
  return /^[A-Z]{3}\d{4}$/.test(p) ? `${p.slice(0, 3)}-${p.slice(3)}` : p;
}

function iniciais(nome) {
  return String(nome || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

module.exports = { moeda, numero, percentual, data, dataHora, dataInput, cpf, cnpj, cep, placa, iniciais };
