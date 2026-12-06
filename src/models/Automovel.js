const mongoose = require('mongoose');
const { TIPOS_PROPRIETARIO } = require('../domain/constantes');
const { normalizarPlaca, validarPlaca, validarRenavam, somenteDigitos } = require('../domain/regras');

const { Schema } = mongoose;
const ANO_MAXIMO = () => new Date().getFullYear() + 1;

const automovelSchema = new Schema(
  {
    marca: { type: String, required: [true, 'Informe a marca.'], trim: true, maxlength: 40 },
    modelo: { type: String, required: [true, 'Informe o modelo.'], trim: true, maxlength: 60 },
    ano: {
      type: Number,
      required: [true, 'Informe o ano.'],
      min: [1950, 'Ano mínimo: 1950.'],
      validate: { validator: (v) => v <= ANO_MAXIMO(), message: 'Ano não pode ser superior ao próximo ano-modelo.' }
    },
    placa: {
      type: String,
      required: [true, 'Informe a placa.'],
      unique: true,
      set: normalizarPlaca,
      validate: { validator: validarPlaca, message: 'Placa inválida (use ABC1234 ou ABC1D23).' }
    },
    /** Matrícula/identificador do veículo: RENAVAM (11 dígitos). */
    matricula: {
      type: String,
      required: [true, 'Informe a matrícula (RENAVAM).'],
      unique: true,
      set: somenteDigitos,
      validate: { validator: validarRenavam, message: 'RENAVAM inválido.' }
    },
    cor: { type: String, trim: true, maxlength: 30, default: '' },
    valorDiaria: { type: Number, required: [true, 'Informe o valor da diária.'], min: [1, 'Valor da diária deve ser positivo.'] },
    /** Proprietário atual: referência a um Usuario (Cliente ou Agente Empresa/Banco). */
    proprietario: { type: Schema.Types.ObjectId, ref: 'Usuario', required: [true, 'Informe o proprietário.'] },
    tipoProprietario: {
      type: String,
      required: true,
      enum: { values: Object.values(TIPOS_PROPRIETARIO), message: 'Proprietário deve ser cliente, empresa ou banco.' }
    }
  },
  {
    collection: 'automoveis',
    timestamps: { createdAt: 'dataCadastro', updatedAt: 'dataAtualizacao' },
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

automovelSchema.virtual('descricao').get(function descricao() {
  return `${this.marca} ${this.modelo} ${this.ano}`;
});

module.exports = mongoose.model('Automovel', automovelSchema);
