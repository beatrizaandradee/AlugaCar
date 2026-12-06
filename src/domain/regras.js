/**
 * Regras de negócio puras (sem acesso a banco de dados).
 * Ficam isoladas para serem reaproveitadas pelos models/services
 * e testadas unitariamente com `npm test` (node:test).
 */

const { RegraNegocioError } = require('./erros');
const { podeTransitar, rotuloStatus } = require('./statusPedido');
const {
  MAX_EMPREGOS,
  TIPOS_AGENTE,
  TIPOS_PROPRIETARIO,
  PERFIS,
  LIMITE_COMPROMETIMENTO_RENDA
} = require('./constantes');

const UM_DIA_MS = 24 * 60 * 60 * 1000;
const MAX_DIAS_ALUGUEL = 365;

/* ------------------------------------------------------------------ */
/* Documentos e identificadores                                        */
/* ------------------------------------------------------------------ */

function somenteDigitos(valor) {
  return String(valor ?? '').replace(/\D/g, '');
}

/** Valida CPF pelos dígitos verificadores (módulo 11). */
function validarCPF(cpf) {
  const d = somenteDigitos(cpf);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const calc = (base) => {
    let soma = 0;
    for (let i = 0; i < base.length; i += 1) soma += Number(base[i]) * (base.length + 1 - i);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };
  return calc(d.slice(0, 9)) === Number(d[9]) && calc(d.slice(0, 10)) === Number(d[10]);
}

/** Valida CNPJ pelos dígitos verificadores (módulo 11). */
function validarCNPJ(cnpj) {
  const d = somenteDigitos(cnpj);
  if (d.length !== 14 || /^(\d)\1{13}$/.test(d)) return false;
  const calc = (base) => {
    const pesos = base.length === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const soma = base.split('').reduce((acc, n, i) => acc + Number(n) * pesos[i], 0);
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  return calc(d.slice(0, 12)) === Number(d[12]) && calc(d.slice(0, 13)) === Number(d[13]);
}

/** Normaliza a placa (maiúsculas, sem hífen/espaços). */
function normalizarPlaca(placa) {
  return String(placa ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/** Aceita o padrão antigo (ABC1234) e o padrão Mercosul (ABC1D23). */
function validarPlaca(placa) {
  return /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(normalizarPlaca(placa));
}

/** Valida o RENAVAM (11 dígitos), usado como "matrícula" do veículo. */
function validarRenavam(renavam) {
  const d = somenteDigitos(renavam);
  if (d.length !== 11) return false;
  const pesos = [3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const soma = pesos.reduce((acc, p, i) => acc + Number(d[i]) * p, 0);
  let dv = (soma * 10) % 11;
  if (dv === 10) dv = 0;
  return dv === Number(d[10]);
}

/* ------------------------------------------------------------------ */
/* Cliente                                                             */
/* ------------------------------------------------------------------ */

/** Regra: no máximo 3 vínculos empregador/rendimento por cliente. */
function validarQuantidadeEmpregos(empregos) {
  const qtd = Array.isArray(empregos) ? empregos.length : 0;
  if (qtd > MAX_EMPREGOS) {
    throw new RegraNegocioError(`Um cliente pode ter no máximo ${MAX_EMPREGOS} vínculos de empregador/rendimento (informados: ${qtd}).`);
  }
  return true;
}

function calcularRendaTotal(empregos) {
  return (empregos || []).reduce((acc, e) => acc + (Number(e.rendimento) || 0), 0);
}

/* ------------------------------------------------------------------ */
/* Datas e período de aluguel                                          */
/* ------------------------------------------------------------------ */

/** Converte "AAAA-MM-DD" em Date (meia-noite UTC). Retorna null se inválida. */
function parseDataISO(valor) {
  if (valor instanceof Date) return Number.isNaN(valor.getTime()) ? null : valor;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(valor ?? '').trim());
  if (!m) return null;
  const data = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return data.getUTCDate() === Number(m[3]) ? data : null;
}

/** Data de hoje (calendário local do servidor) como meia-noite UTC. */
function hojeUTC(agora = new Date()) {
  return new Date(Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate()));
}

function calcularDiarias(inicio, fim) {
  const dias = Math.round((fim.getTime() - inicio.getTime()) / UM_DIA_MS);
  return Math.max(1, dias);
}

/** Valida o período de aluguel solicitado. Lança RegraNegocioError se inválido. */
function validarPeriodoAluguel(inicio, fim, hoje = hojeUTC()) {
  if (!inicio || !fim) throw new RegraNegocioError('Informe datas de início e fim válidas.');
  if (inicio < hoje) throw new RegraNegocioError('A data de início não pode estar no passado.');
  if (fim <= inicio) throw new RegraNegocioError('A data de término deve ser posterior à data de início.');
  if (calcularDiarias(inicio, fim) > MAX_DIAS_ALUGUEL) {
    throw new RegraNegocioError(`O período máximo de aluguel é de ${MAX_DIAS_ALUGUEL} dias.`);
  }
  return true;
}

/** Dois períodos [aIni, aFim) e [bIni, bFim) se sobrepõem? */
function periodosSeSobrepoem(aIni, aFim, bIni, bFim) {
  return aIni < bFim && bIni < aFim;
}

/* ------------------------------------------------------------------ */
/* Pedido                                                              */
/* ------------------------------------------------------------------ */

/** Garante que a transição de status é permitida pela máquina de estados. */
function assegurarTransicao(atual, destino) {
  if (!podeTransitar(atual, destino)) {
    throw new RegraNegocioError(`Não é possível alterar um pedido de "${rotuloStatus(atual)}" para "${rotuloStatus(destino)}".`);
  }
  return true;
}

/**
 * Indicador de comprometimento de renda (apoio à decisão do agente).
 * Considera o custo mensal equivalente do aluguel sobre a renda mensal.
 */
function calcularComprometimentoRenda({ valorDiaria, diarias, rendaMensal }) {
  if (!rendaMensal || rendaMensal <= 0) return { indice: null, dentroDoLimite: false };
  const custoMensal = diarias >= 30 ? valorDiaria * 30 : valorDiaria * diarias;
  const indice = custoMensal / rendaMensal;
  return { indice, custoMensal, dentroDoLimite: indice <= LIMITE_COMPROMETIMENTO_RENDA };
}

/* ------------------------------------------------------------------ */
/* Automóvel e contrato de crédito                                     */
/* ------------------------------------------------------------------ */

/** Descobre o tipo de proprietário a partir do usuário (Cliente, Empresa ou Banco). */
function tipoProprietarioDe(usuario) {
  if (!usuario) return null;
  if (usuario.perfil === PERFIS.CLIENTE) return TIPOS_PROPRIETARIO.CLIENTE;
  if (usuario.perfil === PERFIS.AGENTE) {
    return usuario.tipo === TIPOS_AGENTE.BANCO ? TIPOS_PROPRIETARIO.BANCO : TIPOS_PROPRIETARIO.EMPRESA;
  }
  return null;
}

/** Regra: todo automóvel deve ter um proprietário identificado (cliente, empresa ou banco). */
function assegurarProprietarioValido(usuario) {
  const tipo = tipoProprietarioDe(usuario);
  if (!tipo) throw new RegraNegocioError('O automóvel deve possuir um proprietário identificado: cliente, empresa ou banco.');
  return tipo;
}

/** Regra: contrato de crédito só pode ser concedido por agente do tipo banco. */
function assegurarAgenteBanco(agente) {
  if (!agente || agente.perfil !== PERFIS.AGENTE || agente.tipo !== TIPOS_AGENTE.BANCO) {
    throw new RegraNegocioError('Contratos de crédito só podem ser concedidos por um agente do tipo Banco.');
  }
  return true;
}

/** Parcela pelo Sistema Price. taxaMensal em % (ex.: 1.99). */
function calcularParcela(valorFinanciado, taxaMensal, prazoMeses) {
  const pv = Number(valorFinanciado);
  const n = Number(prazoMeses);
  const i = Number(taxaMensal) / 100;
  if (!(pv > 0) || !(n > 0)) return 0;
  const parcela = i === 0 ? pv / n : (pv * i) / (1 - (1 + i) ** -n);
  return Math.round(parcela * 100) / 100;
}

module.exports = {
  MAX_DIAS_ALUGUEL,
  somenteDigitos,
  validarCPF,
  validarCNPJ,
  normalizarPlaca,
  validarPlaca,
  validarRenavam,
  validarQuantidadeEmpregos,
  calcularRendaTotal,
  parseDataISO,
  hojeUTC,
  calcularDiarias,
  validarPeriodoAluguel,
  periodosSeSobrepoem,
  assegurarTransicao,
  calcularComprometimentoRenda,
  tipoProprietarioDe,
  assegurarProprietarioValido,
  assegurarAgenteBanco,
  calcularParcela
};
