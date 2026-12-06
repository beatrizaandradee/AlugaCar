const mongoose = require('mongoose');
const { STATUS } = require('../domain/statusPedido');
const { PARECERES } = require('../domain/constantes');
const { calcularDiarias } = require('../domain/regras');

const { Schema } = mongoose;

/** Avaliação financeira registrada por um agente (subdocumento 0..1 do pedido). */
const avaliacaoSchema = new Schema(
  {
    agente: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true },
    data: { type: Date, required: true, default: Date.now },
    parecer: { type: String, required: true, enum: Object.values(PARECERES) },
    observacao: {
      type: String,
      required: [true, 'Informe a observação/justificativa.'],
      trim: true,
      minlength: [10, 'A justificativa deve ter pelo menos 10 caracteres.'],
      maxlength: 1000
    },
    indiceComprometimento: { type: Number, default: null }
  },
  { _id: false }
);

/** Registro de auditoria de cada mudança de status (histórico do pedido). */
const eventoHistoricoSchema = new Schema(
  {
    status: { type: String, required: true, enum: Object.values(STATUS) },
    data: { type: Date, required: true, default: Date.now },
    autor: { type: Schema.Types.ObjectId, ref: 'Usuario' },
    descricao: { type: String, trim: true, maxlength: 300 }
  },
  { _id: false }
);

const pedidoSchema = new Schema(
  {
    cliente: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true, index: true },
    automovel: { type: Schema.Types.ObjectId, ref: 'Automovel', required: [true, 'Selecione um automóvel.'] },
    dataInicio: { type: Date, required: [true, 'Informe a data de início.'] },
    dataFim: { type: Date, required: [true, 'Informe a data de término.'] },
    valorDiaria: { type: Number, required: true, min: 0 }, // "foto" do valor no momento do pedido
    observacoesCliente: { type: String, trim: true, maxlength: 500, default: '' },
    status: { type: String, required: true, enum: Object.values(STATUS), default: STATUS.EM_ANALISE, index: true },
    agenteResponsavel: { type: Schema.Types.ObjectId, ref: 'Usuario', default: null },
    avaliacao: { type: avaliacaoSchema, default: null },
    historico: { type: [eventoHistoricoSchema], default: [] }
  },
  {
    collection: 'pedidos',
    optimisticConcurrency: true, // evita que duas avaliações simultâneas se sobrescrevam
    timestamps: { createdAt: 'dataCriacao', updatedAt: 'dataAtualizacao' },
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

pedidoSchema.index({ automovel: 1, status: 1, dataInicio: 1, dataFim: 1 });

pedidoSchema.path('dataFim').validate(function validarFim(fim) {
  return !this.dataInicio || !fim || fim > this.dataInicio;
}, 'A data de término deve ser posterior à data de início.');

/** Código curto e legível exibido na interface (ex.: #A1B2C3). */
pedidoSchema.virtual('codigo').get(function codigo() {
  return `#${String(this._id).slice(-6).toUpperCase()}`;
});

pedidoSchema.virtual('diarias').get(function diarias() {
  if (!this.dataInicio || !this.dataFim) return 0;
  return calcularDiarias(this.dataInicio, this.dataFim);
});

pedidoSchema.virtual('valorTotal').get(function valorTotal() {
  return Math.round(this.diarias * (this.valorDiaria || 0) * 100) / 100;
});

/** Relação 1 : 0..1 com ContratoCredito (populável). */
pedidoSchema.virtual('contrato', {
  ref: 'ContratoCredito',
  localField: '_id',
  foreignField: 'pedido',
  justOne: true
});

/** Registra a mudança de status no histórico (usado pelos services). */
pedidoSchema.methods.registrarStatus = function registrarStatus(status, autorId, descricao) {
  this.status = status;
  this.historico.push({ status, data: new Date(), autor: autorId, descricao });
};

module.exports = mongoose.model('Pedido', pedidoSchema);
