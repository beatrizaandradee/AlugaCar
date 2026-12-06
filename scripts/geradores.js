/**
 * Geradores de documentos VÁLIDOS (dígitos verificadores corretos) para
 * dados de exemplo e testes. Os números são fictícios.
 */

function dvModulo11(base, pesos) {
  const soma = base.split('').reduce((acc, n, i) => acc + Number(n) * pesos[i], 0);
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

/** Recebe 9 dígitos e devolve o CPF completo (11 dígitos). */
function gerarCPF(base9) {
  let cpf = String(base9).padStart(9, '0').slice(0, 9);
  for (let tamanho = 9; tamanho <= 10; tamanho += 1) {
    let soma = 0;
    for (let i = 0; i < tamanho; i += 1) soma += Number(cpf[i]) * (tamanho + 1 - i);
    const resto = (soma * 10) % 11;
    cpf += String(resto === 10 ? 0 : resto);
  }
  return cpf;
}

/** Recebe 12 dígitos (8 raiz + 4 filial) e devolve o CNPJ completo. */
function gerarCNPJ(base12) {
  let cnpj = String(base12).padStart(12, '0').slice(0, 12);
  cnpj += dvModulo11(cnpj, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  cnpj += dvModulo11(cnpj, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return cnpj;
}

/** Recebe 10 dígitos e devolve o RENAVAM completo (11 dígitos). */
function gerarRenavam(base10) {
  const base = String(base10).padStart(10, '0').slice(0, 10);
  const pesos = [3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const soma = pesos.reduce((acc, p, i) => acc + Number(base[i]) * p, 0);
  let dv = (soma * 10) % 11;
  if (dv === 10) dv = 0;
  return base + dv;
}

module.exports = { gerarCPF, gerarCNPJ, gerarRenavam };
