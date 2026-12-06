const { Usuario, Automovel, Pedido } = require('../models');
const { RegraNegocioError, NaoEncontradoError, AcessoNegadoError } = require('../domain/erros');
const { PERFIS, TIPOS_PROPRIETARIO } = require('../domain/constantes');
const { STATUS_ATIVOS, STATUS_QUE_OCUPAM_VEICULO } = require('../domain/statusPedido');
const { assegurarProprietarioValido, hojeUTC } = require('../domain/regras');

function texto(v) {
  return typeof v === 'string' ? v.trim() : '';
}

function ehAgente(usuario) {
  return usuario && usuario.perfil === PERFIS.AGENTE;
}

/** Agentes gerenciam qualquer automóvel; clientes, apenas os de sua propriedade. */
function assegurarPodeGerenciar(automovel, usuario) {
  if (ehAgente(usuario)) return;
  if (String(automovel.proprietario._id || automovel.proprietario) !== String(usuario.id)) {
    throw new AcessoNegadoError('Você só pode alterar automóveis de sua propriedade.');
  }
}

/**
 * Define o proprietário atual. Cliente: sempre ele mesmo.
 * Agente: escolhe qualquer cliente, empresa ou banco cadastrado.
 */
async function resolverProprietario(body, usuario) {
  const id = ehAgente(usuario) ? texto(body.proprietario) : usuario.id;
  if (!id) throw new RegraNegocioError('Selecione o proprietário do automóvel.');
  const dono = await Usuario.findById(id).lean().catch(() => null);
  const tipo = assegurarProprietarioValido(dono);
  return { proprietario: dono._id, tipoProprietario: tipo };
}

function montarDados(body) {
  return {
    marca: texto(body.marca),
    modelo: texto(body.modelo),
    ano: Number(body.ano),
    placa: texto(body.placa),
    matricula: texto(body.matricula),
    cor: texto(body.cor),
    valorDiaria: Number(String(body.valorDiaria ?? '').replace(',', '.'))
  };
}

async function listar({ busca, tipoProprietario, somenteDoUsuario } = {}, usuario) {
  const filtro = {};
  if (busca) {
    const termo = new RegExp(busca.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filtro.$or = [{ marca: termo }, { modelo: termo }, { placa: termo }];
  }
  if (Object.values(TIPOS_PROPRIETARIO).includes(tipoProprietario)) filtro.tipoProprietario = tipoProprietario;
  if (somenteDoUsuario && usuario) filtro.proprietario = usuario.id;
  return Automovel.find(filtro).populate('proprietario', 'nome perfil tipo').sort({ marca: 1, modelo: 1 });
}

/** Automóveis sem aluguel aprovado/em execução hoje (vitrine para novos pedidos). */
async function listarDisponiveisHoje() {
  const hoje = hojeUTC();
  const ocupados = await Pedido.distinct('automovel', {
    status: { $in: STATUS_QUE_OCUPAM_VEICULO },
    dataInicio: { $lte: hoje },
    dataFim: { $gt: hoje }
  });
  return Automovel.find({ _id: { $nin: ocupados } }).sort({ valorDiaria: 1 });
}

async function buscar(id) {
  const automovel = await Automovel.findById(id).populate('proprietario', 'nome perfil tipo email');
  if (!automovel) throw new NaoEncontradoError('Automóvel não encontrado.');
  return automovel;
}

async function assegurarPlacaEMatriculaLivres(dados, ignorarId) {
  const conflito = await Automovel.findOne({
    _id: { $ne: ignorarId },
    $or: [{ placa: dados.placa.toUpperCase().replace(/[^A-Z0-9]/g, '') }, { matricula: dados.matricula.replace(/\D/g, '') }]
  }).lean();
  if (conflito) throw new RegraNegocioError('Já existe um automóvel cadastrado com esta placa ou matrícula (RENAVAM).');
}

async function criar(body, usuario) {
  const dados = { ...montarDados(body), ...(await resolverProprietario(body, usuario)) };
  await assegurarPlacaEMatriculaLivres(dados);
  return Automovel.create(dados);
}

async function atualizar(id, body, usuario) {
  const automovel = await buscar(id);
  assegurarPodeGerenciar(automovel, usuario);
  const dados = { ...montarDados(body), ...(await resolverProprietario(body, usuario)) };
  await assegurarPlacaEMatriculaLivres(dados, automovel._id);
  automovel.set(dados);
  return automovel.save();
}

async function excluir(id, usuario) {
  const automovel = await buscar(id);
  assegurarPodeGerenciar(automovel, usuario);
  const ativos = await Pedido.countDocuments({ automovel: id, status: { $in: STATUS_ATIVOS } });
  if (ativos > 0) {
    throw new RegraNegocioError(`Não é possível excluir: o automóvel está em ${ativos} pedido(s) em andamento.`);
  }
  const historico = await Pedido.countDocuments({ automovel: id });
  if (historico > 0) {
    throw new RegraNegocioError('Não é possível excluir: o automóvel possui histórico de pedidos. Mantenha-o para fins de auditoria.');
  }
  await automovel.deleteOne();
  return automovel;
}

/** Pedidos que ocupam o automóvel (para exibir a agenda na tela de detalhes). */
async function agenda(id) {
  return Pedido.find({ automovel: id, status: { $in: STATUS_QUE_OCUPAM_VEICULO }, dataFim: { $gte: hojeUTC() } })
    .sort({ dataInicio: 1 })
    .select('dataInicio dataFim status')
    .lean();
}

module.exports = { listar, listarDisponiveisHoje, buscar, criar, atualizar, excluir, agenda, assegurarPodeGerenciar };
