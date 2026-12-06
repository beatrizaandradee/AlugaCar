const mongoose = require('mongoose');
const { SITUACOES_CREDITO } = require('../domain/constantes');
const { calcularParcela } = require('../domain/regras');

const { Schema } = mongoose;

/**
 * Contrato de crédito (opcional) associado a um pedido de aluguel.
 * Regra: só pode ser concedido por um agente do tipo BANCO (validado no service).
 */
const contratoCreditoSchema = new Schema(
  {
    pedido: { type: Schema.Types.ObjectId, ref: 'Pedido', required: true, unique: true },
    banco: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true, index: true },
    valorFinanciado: { type: Number, required: [true, 'Informe o valor financiado.'], min: [1, 'Valor financiado deve ser positivo.'] },
    prazoMeses: {
      type: Number,
      required: [true, 'Informe o prazo.'],
      min: [1, 'Prazo mínimo: 1 mês.'],
      max: [72, 'Prazo máximo: 72 meses.'],
      validate: { validator: Number.isInteger, message: 'O prazo deve ser um número inteiro de meses.' }
    },
    taxaJurosMensal: {
      type: Number,
      required: [true, 'Informe a taxa de juros.'],
      min: [0, 'Taxa não pode ser negativa.'],
      max: [15, 'Taxa máxima: 15% a.m.']
    },
    valorParcela: { type: Number, min: 0 },
    situacao: {
      type: String,
      required: true,
      enum: { values: Object.values(SITUACOES_CREDITO), message: 'Situação de crédito inválida.' },
      default: SITUACOES_CREDITO.ATIVO
    },
    dataConcessao: { type: Date, required: true, default: Date.now },
    observacao: { type: String, trim: true, maxlength: 500, default: '' }
  },
  {
    collection: 'contratos_credito',
    timestamps: { createdAt: 'dataCriacao', updatedAt: 'dataAtualizacao' },
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Parcela sempre recalculada a partir dos dados do contrato (Sistema Price).
contratoCreditoSchema.pre('validate', function calcularValorParcela() {
  this.valorParcela = calcularParcela(this.valorFinanciado, this.taxaJurosMensal, this.prazoMeses);
});

contratoCreditoSchema.virtual('codigo').get(function codigo() {
  return `CC-${String(this._id).slice(-6).toUpperCase()}`;
});

contratoCreditoSchema.virtual('valorTotalPagar').get(function valorTotalPagar() {
  return Math.round((this.valorParcela || 0) * (this.prazoMeses || 0) * 100) / 100;
});

module.exports = mongoose.model('ContratoCredito', contratoCreditoSchema);
