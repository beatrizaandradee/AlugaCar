/**
 * Popula o banco com dados de exemplo para demonstração.
 *   npm run seed
 * ATENÇÃO: apaga o banco configurado em MONGODB_URI antes de inserir.
 * Senha de todos os usuários: 123456
 */
require('dotenv').config();

const mongoose = require('mongoose');
const { conectarBanco, desconectarBanco } = require('../src/config/database');
const { Usuario, Cliente, Agente, Automovel, Pedido, ContratoCredito } = require('../src/models');
const { STATUS } = require('../src/domain/statusPedido');
const { TIPOS_AGENTE, TIPOS_PROPRIETARIO, PARECERES, SITUACOES_CREDITO } = require('../src/domain/constantes');
const { hojeUTC, calcularComprometimentoRenda, calcularRendaTotal, calcularDiarias } = require('../src/domain/regras');
const { gerarCPF, gerarCNPJ, gerarRenavam } = require('./geradores');

const SENHA = '123456';
const DIA = 24 * 60 * 60 * 1000;
const hoje = hojeUTC();
const dia = (n) => new Date(hoje.getTime() + n * DIA);
const momento = (diasAtras, hora = 10) => new Date(Date.now() - diasAtras * DIA - (12 - hora) * 60 * 60 * 1000);

const endereco = (logradouro, numero, bairro, cidade = 'Belo Horizonte', uf = 'MG', cep = '30140000') => ({
  logradouro, numero, complemento: '', bairro, cidade, uf, cep
});

async function criarUsuarios(senhaHash) {
  const [ana, bruno, carla, daniel] = await Cliente.create([
    {
      nome: 'Ana Souza', email: 'ana@email.com', senhaHash, telefone: '31991112222',
      cpf: gerarCPF('123456789'), rg: 'MG-12.345.678', profissao: 'Analista de Sistemas',
      endereco: endereco('Rua da Bahia', '1200', 'Centro', 'Belo Horizonte', 'MG', '30160011'),
      empregos: [{ entidade: 'Tech Minas Ltda.', rendimento: 6500 }, { entidade: 'Projetos freelance', rendimento: 1800 }]
    },
    {
      nome: 'Bruno Lima', email: 'bruno@email.com', senhaHash, telefone: '31993334444',
      cpf: gerarCPF('987654321'), rg: 'MG-98.765.432', profissao: 'Professor',
      endereco: endereco('Av. Amazonas', '5000', 'Gameleira', 'Belo Horizonte', 'MG', '30510000'),
      empregos: [{ entidade: 'Escola Estadual Afonso Pena', rendimento: 3200 }]
    },
    {
      nome: 'Carla Mendes', email: 'carla@email.com', senhaHash, telefone: '31995556666',
      cpf: gerarCPF('456789123'), rg: 'MG-45.678.912', profissao: 'Engenheira Civil',
      endereco: endereco('Rua Pernambuco', '880', 'Savassi', 'Belo Horizonte', 'MG', '30130150'),
      empregos: [
        { entidade: 'Construtora Alfa S.A.', rendimento: 9800 },
        { entidade: 'Universidade (docente)', rendimento: 4200 },
        { entidade: 'Consultoria própria', rendimento: 2500 }
      ]
    },
    {
      nome: 'Daniel Rocha', email: 'daniel@email.com', senhaHash, telefone: '31997778888',
      cpf: gerarCPF('321654987'), rg: 'MG-32.165.498', profissao: 'Estudante',
      endereco: endereco('Rua Itaú', '45', 'Dom Cabral', 'Betim', 'MG', '32600000'),
      empregos: []
    }
  ]);

  const [locamais, horizonte, aurora] = await Agente.create([
    {
      nome: 'LocaMais Veículos', razaoSocial: 'LocaMais Locação de Veículos Ltda.', email: 'analise@locamais.com.br', senhaHash,
      tipo: TIPOS_AGENTE.EMPRESA, cnpj: gerarCNPJ('112223330001'), responsavel: 'Marcos Pereira', telefone: '3132221000',
      endereco: endereco('Av. Afonso Pena', '3000', 'Funcionários', 'Belo Horizonte', 'MG', '30130009')
    },
    {
      nome: 'Banco Horizonte', razaoSocial: 'Banco Horizonte S.A.', email: 'credito@bancohorizonte.com.br', senhaHash,
      tipo: TIPOS_AGENTE.BANCO, cnpj: gerarCNPJ('445556660001'), codigoBanco: '901', responsavel: 'Juliana Prado', telefone: '3140041000',
      endereco: endereco('Av. do Contorno', '6000', 'Savassi', 'Belo Horizonte', 'MG', '30110042')
    },
    {
      nome: 'Banco Aurora', razaoSocial: 'Banco Aurora Múltiplo S.A.', email: 'analise@bancoaurora.com.br', senhaHash,
      tipo: TIPOS_AGENTE.BANCO, cnpj: gerarCNPJ('778889990001'), codigoBanco: '902', responsavel: 'Ricardo Alves', telefone: '1130031000',
      endereco: endereco('Av. Paulista', '1500', 'Bela Vista', 'São Paulo', 'SP', '01310200')
    }
  ]);

  return { ana, bruno, carla, daniel, locamais, horizonte, aurora };
}

async function criarAutomoveis(u) {
  const carro = (marca, modelo, ano, placa, base, cor, valorDiaria, dono, tipoProprietario) => ({
    marca, modelo, ano, placa, matricula: gerarRenavam(base), cor, valorDiaria, proprietario: dono._id, tipoProprietario
  });
  const [tcross, onix, hb20, compass, corolla, kwid, pulse] = await Automovel.create([
    carro('Volkswagen', 'T-Cross', 2024, 'RTX4B21', '0123456789', 'Branco', 189.9, u.locamais, TIPOS_PROPRIETARIO.EMPRESA),
    carro('Chevrolet', 'Onix', 2023, 'QWE1A23', '1234567890', 'Prata', 119.9, u.locamais, TIPOS_PROPRIETARIO.EMPRESA),
    carro('Hyundai', 'HB20', 2022, 'PLM2C34', '2345678901', 'Vermelho', 109.9, u.ana, TIPOS_PROPRIETARIO.CLIENTE),
    carro('Jeep', 'Compass', 2024, 'SDF3G45', '3456789012', 'Preto', 289.9, u.horizonte, TIPOS_PROPRIETARIO.BANCO),
    carro('Toyota', 'Corolla', 2023, 'HJK4I56', '4567890123', 'Cinza', 249.9, u.aurora, TIPOS_PROPRIETARIO.BANCO),
    carro('Renault', 'Kwid', 2022, 'MNB5678', '5678901234', 'Laranja', 89.9, u.locamais, TIPOS_PROPRIETARIO.EMPRESA),
    carro('Fiat', 'Pulse', 2024, 'GHT6J78', '6789012345', 'Azul', 139.9, u.carla, TIPOS_PROPRIETARIO.CLIENTE)
  ]);
  return { tcross, onix, hb20, compass, corolla, kwid, pulse };
}

/** Cria um pedido com histórico e (se houver) avaliação, preservando datas retroativas. */
async function criarPedido({ cliente, automovel, inicio, fim, criadoHa, eventos = [], avaliacao, observacoesCliente = '' }) {
  const dataCriacao = momento(criadoHa, 9);
  const pedido = new Pedido({
    cliente: cliente._id,
    automovel: automovel._id,
    dataInicio: inicio,
    dataFim: fim,
    valorDiaria: automovel.valorDiaria,
    observacoesCliente,
    historico: [{ status: STATUS.EM_ANALISE, data: dataCriacao, autor: cliente._id, descricao: 'Pedido criado pelo cliente.' }]
  });
  let ultimaData = dataCriacao;
  if (avaliacao) {
    const diarias = calcularDiarias(inicio, fim);
    const { indice } = calcularComprometimentoRenda({ valorDiaria: automovel.valorDiaria, diarias, rendaMensal: calcularRendaTotal(cliente.empregos) });
    pedido.avaliacao = { ...avaliacao, agente: avaliacao.agente._id, indiceComprometimento: indice };
    pedido.agenteResponsavel = avaliacao.agente._id;
  }
  eventos.forEach((e) => {
    pedido.historico.push({ status: e.status, data: e.data, autor: e.autor._id, descricao: e.descricao });
    ultimaData = e.data;
  });
  pedido.status = pedido.historico[pedido.historico.length - 1].status;
  await pedido.save();
  await Pedido.collection.updateOne({ _id: pedido._id }, { $set: { dataCriacao, dataAtualizacao: ultimaData } });
  return pedido;
}

async function criarPedidos(u, c) {
  const p = {};

  p.analiseAna = await criarPedido({
    cliente: u.ana, automovel: c.tcross, inicio: dia(3), fim: dia(7), criadoHa: 0.2,
    observacoesCliente: 'Viagem a trabalho para Ouro Preto.'
  });

  p.analiseBruno = await criarPedido({ cliente: u.bruno, automovel: c.onix, inicio: dia(5), fim: dia(12), criadoHa: 1 });

  p.analiseDaniel = await criarPedido({ cliente: u.daniel, automovel: c.kwid, inicio: dia(2), fim: dia(4), criadoHa: 0.5 });

  const avAprov = { agente: u.locamais, data: momento(1, 15), parecer: PARECERES.APROVADO, observacao: 'Renda compatível com o valor do aluguel. Documentação em ordem.' };
  p.aprovadoAna = await criarPedido({
    cliente: u.ana, automovel: c.pulse, inicio: dia(10), fim: dia(15), criadoHa: 2, avaliacao: avAprov,
    eventos: [{ status: STATUS.APROVADO, data: avAprov.data, autor: u.locamais, descricao: 'Avaliação financeira: aprovado.' }]
  });

  const avExec = { agente: u.horizonte, data: momento(5, 11), parecer: PARECERES.APROVADO, observacao: 'Cliente com três fontes de renda comprovadas. Comprometimento acima da referência, mitigado por crédito bancário parcial.' };
  p.execucaoCarla = await criarPedido({
    cliente: u.carla, automovel: c.compass, inicio: dia(-2), fim: dia(28), criadoHa: 7, avaliacao: avExec,
    eventos: [
      { status: STATUS.APROVADO, data: avExec.data, autor: u.horizonte, descricao: 'Avaliação financeira: aprovado.' },
      { status: STATUS.CONTRATO_EM_EXECUCAO, data: momento(3, 16), autor: u.carla, descricao: 'Cliente confirmou o pedido aprovado. Contrato em execução.' }
    ]
  });

  const avReprov = { agente: u.aurora, data: momento(3, 14), parecer: PARECERES.REPROVADO, observacao: 'Comprometimento de renda acima de 100% para o período solicitado (30 dias). Sugerimos um período menor ou outro veículo.' };
  p.reprovadoBruno = await criarPedido({
    cliente: u.bruno, automovel: c.corolla, inicio: dia(20), fim: dia(50), criadoHa: 4, avaliacao: avReprov,
    eventos: [{ status: STATUS.REPROVADO, data: avReprov.data, autor: u.aurora, descricao: 'Avaliação financeira: reprovado.' }]
  });

  p.canceladoCarla = await criarPedido({
    cliente: u.carla, automovel: c.kwid, inicio: dia(8), fim: dia(10), criadoHa: 6,
    eventos: [{ status: STATUS.CANCELADO, data: momento(5, 18), autor: u.carla, descricao: 'Cancelado pelo cliente: mudança de planos.' }]
  });

  const avFinal = { agente: u.locamais, data: momento(33, 10), parecer: PARECERES.APROVADO, observacao: 'Aprovado. Cliente recorrente sem pendências.' };
  p.finalizadoAna = await criarPedido({
    cliente: u.ana, automovel: c.onix, inicio: dia(-30), fim: dia(-25), criadoHa: 35, avaliacao: avFinal,
    eventos: [
      { status: STATUS.APROVADO, data: avFinal.data, autor: u.locamais, descricao: 'Avaliação financeira: aprovado.' },
      { status: STATUS.CONTRATO_EM_EXECUCAO, data: momento(31, 9), autor: u.ana, descricao: 'Cliente confirmou o pedido aprovado. Contrato em execução.' },
      { status: STATUS.FINALIZADO, data: momento(25, 17), autor: u.locamais, descricao: 'Aluguel finalizado e veículo devolvido.' }
    ]
  });

  return p;
}

async function seed() {
  await conectarBanco();
  console.log('[seed] Limpando o banco de dados...');
  await mongoose.connection.dropDatabase();
  await Promise.all([Usuario, Cliente, Agente, Automovel, Pedido, ContratoCredito].map((m) => m.createIndexes()));

  const senhaHash = await Usuario.gerarHashSenha(SENHA);
  const u = await criarUsuarios(senhaHash);
  const c = await criarAutomoveis(u);
  const p = await criarPedidos(u, c);

  await ContratoCredito.create({
    pedido: p.execucaoCarla._id,
    banco: u.horizonte._id,
    valorFinanciado: 6000,
    prazoMeses: 12,
    taxaJurosMensal: 1.49,
    situacao: SITUACOES_CREDITO.ATIVO,
    dataConcessao: momento(3, 17),
    observacao: 'Financiamento parcial do aluguel mensal do Jeep Compass.'
  });

  const totais = await Promise.all([Cliente, Agente, Automovel, Pedido, ContratoCredito].map((m) => m.countDocuments()));
  console.log(`[seed] OK: ${totais[0]} clientes, ${totais[1]} agentes, ${totais[2]} automóveis, ${totais[3]} pedidos, ${totais[4]} contrato(s).`);
  console.log('[seed] Logins (senha 123456):');
  console.log('        cliente ........ ana@email.com | bruno@email.com | carla@email.com | daniel@email.com');
  console.log('        agente empresa . analise@locamais.com.br');
  console.log('        agente banco ... credito@bancohorizonte.com.br | analise@bancoaurora.com.br');
}

seed()
  .catch((err) => {
    console.error('[seed] Falhou:', err);
    process.exitCode = 1;
  })
  .finally(() => desconectarBanco());
