const { Usuario, Cliente, Agente, Automovel, Pedido, ContratoCredito } = require('../models');
const { RegraNegocioError, NaoEncontradoError, AcessoNegadoError } = require('../domain/erros');
const { PERFIS, TIPOS_AGENTE, SITUACOES_CREDITO } = require('../domain/constantes');
const { STATUS_ATIVOS } = require('../domain/statusPedido');
const { validarQuantidadeEmpregos, somenteDigitos } = require('../domain/regras');

const TAMANHO_MINIMO_SENHA = 6;

/* ---------------------------- utilidades ---------------------------- */

function texto(v) {
  return typeof v === 'string' ? v.trim() : '';
}

function montarEndereco(body) {
  const e = body.endereco || {};
  return {
    logradouro: texto(e.logradouro),
    numero: texto(e.numero),
    complemento: texto(e.complemento),
    bairro: texto(e.bairro),
    cidade: texto(e.cidade),
    uf: texto(e.uf),
    cep: texto(e.cep)
  };
}

/** Converte as linhas do formulário em vínculos, ignorando linhas vazias. */
function montarEmpregos(body) {
  const linhas = Array.isArray(body.empregos) ? body.empregos : Object.values(body.empregos || {});
  return linhas
    .filter((l) => l && (texto(l.entidade) || texto(String(l.rendimento ?? ''))))
    .map((l) => ({ entidade: texto(l.entidade), rendimento: Number(String(l.rendimento).replace(',', '.')) }));
}

function validarSenha(senha, confirmacao, obrigatoria) {
  if (!senha && !obrigatoria) return null;
  if (!senha || senha.length < TAMANHO_MINIMO_SENHA) {
    throw new RegraNegocioError(`A senha deve ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`);
  }
  if (senha !== confirmacao) throw new RegraNegocioError('A confirmação de senha não confere.');
  return senha;
}

async function assegurarEmailLivre(email, ignorarId) {
  const existente = await Usuario.findOne({ email: texto(email).toLowerCase() }).select('_id').lean();
  if (existente && String(existente._id) !== String(ignorarId)) {
    throw new RegraNegocioError('Já existe um usuário cadastrado com este e-mail.');
  }
}

/* ----------------------------- autenticação ----------------------------- */

async function autenticar(email, senha) {
  const usuario = await Usuario.findOne({ email: texto(email).toLowerCase() }).select('+senhaHash');
  if (!usuario || !(await usuario.verificarSenha(senha || ''))) {
    throw new RegraNegocioError('E-mail ou senha inválidos.');
  }
  return usuario;
}

/** Dados mínimos guardados na sessão. */
function dadosSessao(usuario) {
  return {
    id: String(usuario._id),
    nome: usuario.nome,
    email: usuario.email,
    perfil: usuario.perfil,
    tipo: usuario.tipo || null
  };
}

/* -------------------------------- clientes -------------------------------- */

function montarDadosCliente(body) {
  const empregos = montarEmpregos(body);
  validarQuantidadeEmpregos(empregos);
  return {
    nome: texto(body.nome),
    email: texto(body.email),
    telefone: texto(body.telefone),
    endereco: montarEndereco(body),
    cpf: texto(body.cpf),
    rg: texto(body.rg),
    profissao: texto(body.profissao),
    empregos
  };
}

async function assegurarCpfLivre(cpf, ignorarId) {
  const existente = await Cliente.findOne({ cpf: somenteDigitos(cpf) }).select('_id').lean();
  if (existente && String(existente._id) !== String(ignorarId)) {
    throw new RegraNegocioError('Já existe um cliente cadastrado com este CPF.');
  }
}

async function listarClientes({ busca } = {}) {
  const filtro = {};
  if (busca) {
    const termo = new RegExp(busca.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const digitos = somenteDigitos(busca);
    filtro.$or = [{ nome: termo }, { email: termo }];
    if (digitos) filtro.$or.push({ cpf: new RegExp(digitos) });
  }
  return Cliente.find(filtro).sort({ nome: 1 });
}

async function buscarCliente(id) {
  const cliente = await Cliente.findById(id);
  if (!cliente) throw new NaoEncontradoError('Cliente não encontrado.');
  return cliente;
}

async function criarCliente(body) {
  const dados = montarDadosCliente(body);
  const senha = validarSenha(body.senha, body.confirmacaoSenha, true);
  await assegurarEmailLivre(dados.email);
  await assegurarCpfLivre(dados.cpf);
  const cliente = new Cliente({ ...dados, senhaHash: await Usuario.gerarHashSenha(senha) });
  return cliente.save();
}

async function atualizarCliente(id, body) {
  const cliente = await buscarCliente(id);
  const dados = montarDadosCliente(body);
  const senha = validarSenha(body.senha, body.confirmacaoSenha, false);
  await assegurarEmailLivre(dados.email, id);
  await assegurarCpfLivre(dados.cpf, id);
  cliente.set(dados);
  if (senha) cliente.senhaHash = await Usuario.gerarHashSenha(senha);
  return cliente.save();
}

/**
 * Exclui o cliente. Bloqueia se houver pedidos ativos ou automóveis em seu nome;
 * pedidos já encerrados (e seus contratos) são removidos junto.
 */
async function excluirCliente(id) {
  const cliente = await buscarCliente(id);
  const ativos = await Pedido.countDocuments({ cliente: id, status: { $in: STATUS_ATIVOS } });
  if (ativos > 0) {
    throw new RegraNegocioError(`Não é possível excluir: o cliente possui ${ativos} pedido(s) em andamento. Cancele-os antes.`);
  }
  const carros = await Automovel.countDocuments({ proprietario: id });
  if (carros > 0) {
    throw new RegraNegocioError(`Não é possível excluir: o cliente é proprietário de ${carros} automóvel(is). Transfira ou exclua-os antes.`);
  }
  const pedidos = await Pedido.find({ cliente: id }).select('_id').lean();
  await ContratoCredito.deleteMany({ pedido: { $in: pedidos.map((p) => p._id) } });
  await Pedido.deleteMany({ cliente: id });
  await cliente.deleteOne();
  return cliente;
}

/* -------------------------------- agentes -------------------------------- */

function montarDadosAgente(body) {
  const tipo = texto(body.tipo).toUpperCase();
  return {
    nome: texto(body.nome),
    email: texto(body.email),
    telefone: texto(body.telefone),
    endereco: montarEndereco(body),
    tipo,
    cnpj: texto(body.cnpj),
    razaoSocial: texto(body.razaoSocial),
    responsavel: texto(body.responsavel),
    codigoBanco: tipo === TIPOS_AGENTE.BANCO ? texto(body.codigoBanco) : ''
  };
}

async function assegurarCnpjLivre(cnpj, ignorarId) {
  const existente = await Agente.findOne({ cnpj: somenteDigitos(cnpj) }).select('_id').lean();
  if (existente && String(existente._id) !== String(ignorarId)) {
    throw new RegraNegocioError('Já existe um agente cadastrado com este CNPJ.');
  }
}

async function listarAgentes({ tipo } = {}) {
  const filtro = tipo && Object.values(TIPOS_AGENTE).includes(tipo) ? { tipo } : {};
  return Agente.find(filtro).sort({ nome: 1 });
}

async function buscarAgente(id) {
  const agente = await Agente.findById(id);
  if (!agente) throw new NaoEncontradoError('Agente não encontrado.');
  return agente;
}

async function criarAgente(body) {
  const dados = montarDadosAgente(body);
  const senha = validarSenha(body.senha, body.confirmacaoSenha, true);
  await assegurarEmailLivre(dados.email);
  await assegurarCnpjLivre(dados.cnpj);
  const agente = new Agente({ ...dados, senhaHash: await Usuario.gerarHashSenha(senha) });
  return agente.save();
}

/** Somente o próprio agente pode editar/excluir a sua conta. */
function assegurarProprioAgente(id, usuarioLogado) {
  if (String(id) !== String(usuarioLogado.id)) {
    throw new AcessoNegadoError('Um agente só pode alterar ou excluir o próprio cadastro.');
  }
}

async function atualizarAgente(id, body, usuarioLogado) {
  assegurarProprioAgente(id, usuarioLogado);
  const agente = await buscarAgente(id);
  const dados = montarDadosAgente(body);
  if (agente.tipo === TIPOS_AGENTE.BANCO && dados.tipo !== TIPOS_AGENTE.BANCO) {
    const contratos = await ContratoCredito.countDocuments({ banco: id });
    if (contratos > 0) throw new RegraNegocioError('Este banco possui contratos de crédito e não pode deixar de ser do tipo Banco.');
  }
  const senha = validarSenha(body.senha, body.confirmacaoSenha, false);
  await assegurarEmailLivre(dados.email, id);
  await assegurarCnpjLivre(dados.cnpj, id);
  const tipoAnterior = agente.tipo;
  agente.set(dados);
  if (senha) agente.senhaHash = await Usuario.gerarHashSenha(senha);
  await agente.save();
  if (tipoAnterior !== agente.tipo) {
    // mantém coerente o tipo de proprietário dos automóveis do agente (EMPRESA/BANCO)
    await Automovel.updateMany({ proprietario: id }, { tipoProprietario: agente.tipo });
  }
  return agente;
}

async function excluirAgente(id, usuarioLogado) {
  assegurarProprioAgente(id, usuarioLogado);
  const agente = await buscarAgente(id);
  const contratosAtivos = await ContratoCredito.countDocuments({ banco: id, situacao: SITUACOES_CREDITO.ATIVO });
  if (contratosAtivos > 0) {
    throw new RegraNegocioError(`Não é possível excluir: há ${contratosAtivos} contrato(s) de crédito ativo(s) concedido(s) por este banco.`);
  }
  const carros = await Automovel.countDocuments({ proprietario: id });
  if (carros > 0) {
    throw new RegraNegocioError(`Não é possível excluir: o agente é proprietário de ${carros} automóvel(is).`);
  }
  await agente.deleteOne();
  return agente;
}

/** Usuários que podem ser proprietários de automóveis (para o select do formulário). */
async function listarPossiveisProprietarios() {
  return Usuario.find({ perfil: { $in: [PERFIS.CLIENTE, PERFIS.AGENTE] } })
    .select('nome perfil tipo')
    .sort({ perfil: 1, nome: 1 })
    .lean();
}

module.exports = {
  TAMANHO_MINIMO_SENHA,
  autenticar,
  dadosSessao,
  montarEmpregos,
  listarClientes,
  buscarCliente,
  criarCliente,
  atualizarCliente,
  excluirCliente,
  listarAgentes,
  buscarAgente,
  criarAgente,
  atualizarAgente,
  excluirAgente,
  listarPossiveisProprietarios
};
